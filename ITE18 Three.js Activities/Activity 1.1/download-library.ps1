Invoke-WebRequest -Uri 'https://cdn.jsdelivr.net/npm/three@0.148.0/build/three.min.js' -OutFile (Join-Path $PSScriptRoot 'three.min.js')
