@echo off
setlocal
title FarmQuest
set "FARMQUEST_DIR=%~dp0"
if exist "%FARMQUEST_DIR%compose.yaml" goto project
set "FARMQUEST_DIR=C:\FarmQuest\GitHub\farmquest"
if not exist "%FARMQUEST_DIR%\compose.yaml" (
  echo Coloque este lancador na pasta do FarmQuest, ao lado de compose.yaml.
  goto failed
)
:project
pushd "%FARMQUEST_DIR%" || goto failed
set "DOCKER=docker.exe"
where docker.exe >nul 2>&1
if errorlevel 1 set "DOCKER=%ProgramFiles%\Docker\Docker\resources\bin\docker.exe"
"%DOCKER%" --version >nul 2>&1
if errorlevel 1 (
  echo Docker Desktop nao encontrado.
  goto failed
)
"%DOCKER%" info --format "{{.ServerVersion}}" >nul 2>&1
if not errorlevel 1 goto compose
if exist "%ProgramFiles%\Docker\Docker\Docker Desktop.exe" start "" "%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
echo Aguardando o Docker Desktop...
set /a ATTEMPTS=0
:waitdocker
timeout /t 2 /nobreak >nul
"%DOCKER%" info --format "{{.ServerVersion}}" >nul 2>&1
if not errorlevel 1 goto compose
set /a ATTEMPTS+=1
if %ATTEMPTS% LSS 60 goto waitdocker
echo Docker ainda indisponivel. Abra o Docker Desktop e tente novamente.
goto failed
:compose
"%DOCKER%" compose up --build -d
if errorlevel 1 goto failed
echo Aguardando o FarmQuest em http://localhost:5173/ ...
set /a PAGE_ATTEMPTS=0
:waitpage
curl.exe --noproxy "*" --fail --silent --max-time 2 "http://localhost:5173/" >nul 2>&1
if not errorlevel 1 goto openpage
set /a PAGE_ATTEMPTS+=1
if %PAGE_ATTEMPTS% GEQ 30 (
  echo A pagina ainda nao respondeu. Vou abrir o endereco mesmo assim.
  goto openpage
)
timeout /t 1 /nobreak >nul
goto waitpage
:openpage
echo Abrindo http://localhost:5173/
start "" "http://localhost:5173/"
if errorlevel 1 (
  echo O Windows nao abriu o navegador. Digite http://localhost:5173/ no navegador.
  goto failed
)
exit /b 0
:failed
pause
exit /b 1
