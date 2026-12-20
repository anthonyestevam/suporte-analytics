$Port = if ($env:PING_AGENT_PORT) { [int]$env:PING_AGENT_PORT } else { 17831 }
$Token = if ($env:PING_AGENT_TOKEN) { $env:PING_AGENT_TOKEN } else { 'suporte-analytics-local' }
$AllowedOriginsText = if ($env:PING_AGENT_ALLOWED_ORIGINS) { $env:PING_AGENT_ALLOWED_ORIGINS } else { 'https://suporte-analytics.vercel.app' }
$AllowedOrigins = @($AllowedOriginsText.Split(',') | ForEach-Object { $_.Trim() } | Where-Object { $_ })
$AllowedOrigins += 'http://localhost', 'http://127.0.0.1', 'https://localhost', 'https://127.0.0.1'

Add-Type -AssemblyName System.Net
$Listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $Port)
$Listener.Start()
Write-Host "Agente PING local ativo em http://127.0.0.1:$Port"
Write-Host "Pressione Ctrl+C para encerrar."

function ConvertFrom-RequestLines {
    param([string[]]$Lines)
    $RequestLine = $Lines[0].Split(' ')
    $Headers = @{}
    foreach ($Line in $Lines | Select-Object -Skip 1) {
        $Separator = $Line.IndexOf(':')
        if ($Separator -gt 0) {
            $Headers[$Line.Substring(0, $Separator).Trim().ToLower()] = $Line.Substring($Separator + 1).Trim()
        }
    }
    [PSCustomObject]@{ Method = $RequestLine[0]; Path = $RequestLine[1]; Headers = $Headers }
}

function Send-HttpResponse {
    param(
        [System.Net.Sockets.NetworkStream]$Stream,
        [int]$StatusCode,
        [string]$StatusText,
        [object]$Body,
        [string]$Origin,
        [string]$AllowedMethods = 'POST, OPTIONS',
        [string]$AllowedHeaders = 'Authorization, Content-Type'
    )
    $Json = if ($null -eq $Body) { '' } else { $Body | ConvertTo-Json -Depth 8 -Compress }
    $Bytes = [System.Text.Encoding]::UTF8.GetBytes($Json)
    $Headers = "HTTP/1.1 $StatusCode $StatusText`r`nContent-Type: application/json; charset=utf-8`r`nContent-Length: $($Bytes.Length)`r`nConnection: close`r`nAccess-Control-Allow-Methods: $AllowedMethods`r`nAccess-Control-Allow-Headers: $AllowedHeaders`r`n"
    if ($Origin) { $Headers += "Access-Control-Allow-Origin: $Origin`r`n" }
    $HeaderBytes = [System.Text.Encoding]::ASCII.GetBytes($Headers + "`r`n")
    $Stream.Write($HeaderBytes, 0, $HeaderBytes.Length)
    $Stream.Write($Bytes, 0, $Bytes.Length)
    $Stream.Flush()
}

try {
    while ($true) {
        $Client = $Listener.AcceptTcpClient()
        try {
            $Stream = $Client.GetStream()
            $Reader = [System.IO.StreamReader]::new($Stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
            $RequestLines = @()
            while (($Line = $Reader.ReadLine()) -ne $null -and $Line -ne '') { $RequestLines += $Line }
            if ($RequestLines.Count -eq 0) { continue }

            $Request = ConvertFrom-RequestLines $RequestLines
            $Origin = $Request.Headers['origin']
            $LocalOrigin = $Origin -match '^https?://(localhost|127\.0\.0\.1)(:\d+)?$'
            $AllowedOrigin = if (($AllowedOrigins -contains $Origin) -or $LocalOrigin) { $Origin } else { $null }

            if ($Request.Method -eq 'OPTIONS') {
                Send-HttpResponse $Stream 204 'No Content' $null $AllowedOrigin
                continue
            }

            if ($Request.Method -eq 'GET' -and $Request.Path -eq '/health') {
                Send-HttpResponse $Stream 200 'OK' @{ ok = $true; packets = 20 } $AllowedOrigin
                continue
            }

            if ($Request.Method -ne 'POST' -or $Request.Path -ne '/ping') {
                Send-HttpResponse $Stream 404 'Not Found' @{ error = 'Endpoint nao encontrado.' } $AllowedOrigin
                continue
            }

            if ($Request.Headers['authorization'] -ne "Bearer $Token") {
                Send-HttpResponse $Stream 401 'Unauthorized' @{ error = 'Token local invalido.' } $AllowedOrigin
                continue
            }

            $Length = 0
            if ($Request.Headers['content-length']) { $Length = [int]$Request.Headers['content-length'] }
            $BodyChars = New-Object char[] $Length
            $Read = 0
            while ($Read -lt $Length) {
                $Count = $Reader.Read($BodyChars, $Read, $Length - $Read)
                if ($Count -eq 0) { break }
                $Read += $Count
            }
            $BodyText = -join $BodyChars
            $Payload = $BodyText | ConvertFrom-Json
            $IpText = [string]$Payload.ip
            $IpAddress = $null
            if (-not [System.Net.IPAddress]::TryParse($IpText, [ref]$IpAddress)) {
                Send-HttpResponse $Stream 400 'Bad Request' @{ error = 'IP invalido.' } $AllowedOrigin
                continue
            }

            $Ping = [System.Net.NetworkInformation.Ping]::new()
            $Timeout = 1000
            $Buffer = [byte[]](1..32)
            $Results = @()
            for ($Index = 0; $Index -lt 20; $Index++) {
                try {
                    $Reply = $Ping.Send($IpAddress, $Timeout, $Buffer)
                    $Results += [PSCustomObject]@{ Success = $Reply.Status -eq [System.Net.NetworkInformation.IPStatus]::Success; Time = [double]$Reply.RoundtripTime }
                } catch {
                    $Results += [PSCustomObject]@{ Success = $false; Time = 0 }
                }
            }
            $Ping.Dispose()

            $Received = @($Results | Where-Object { $_.Success })
            $Sent = $Results.Count
            $Lost = $Sent - $Received.Count
            $LossPercent = [Math]::Round(($Lost / $Sent) * 100, 1)
            $Times = @($Received | Where-Object { $_.Time -ne $null } | ForEach-Object { [double]$_.Time })
            $MinMs = if ($Times.Count) { [Math]::Round(($Times | Measure-Object -Minimum).Minimum, 1) } else { $null }
            $AvgMs = if ($Times.Count) { [Math]::Round(($Times | Measure-Object -Average).Average, 1) } else { $null }
            $MaxMs = if ($Times.Count) { [Math]::Round(($Times | Measure-Object -Maximum).Maximum, 1) } else { $null }

            Send-HttpResponse $Stream 200 'OK' @{
                ip = $IpText
                packets = 20
                sent = $Sent
                received = $Received.Count
                lost = $Lost
                lossPercent = $LossPercent
                minMs = $MinMs
                avgMs = $AvgMs
                maxMs = $MaxMs
            } $AllowedOrigin
        } catch {
            Write-Error $_
        } finally {
            if ($Stream) { $Stream.Dispose() }
            $Client.Dispose()
        }
    }
} finally {
    $Listener.Stop()
}
