@echo off
setlocal
pushd "%~dp0"
set "CSC=%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" (
  echo Compilador .NET Framework indisponivel. Use Abrir_FarmQuest.cmd.
  pause
  exit /b 1
)
"%CSC%" /nologo /target:winexe /platform:anycpu /reference:System.Windows.Forms.dll /out:FarmQuest.exe FarmQuest.cs
if errorlevel 1 (
  echo Falha ao gerar o executavel.
  pause
  exit /b 1
)
echo FarmQuest.exe foi criado nesta pasta.
pause
