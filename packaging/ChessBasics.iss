; Windows release installer. Payload and offline dependency are provided by Build-Release.ps1.
#ifndef PayloadDir
  #error PayloadDir is required
#endif
#ifndef RuntimeInstaller
  #error RuntimeInstaller is required
#endif
#ifndef ReleaseDir
  #error ReleaseDir is required
#endif
#ifndef ReleaseVersion
  #error ReleaseVersion is required
#endif
#ifndef SetupIcon
  #error SetupIcon is required
#endif
#ifndef OutputSuffix
  #define OutputSuffix ""
#endif

[Setup]
AppId={{DBEF4E00-F75C-4AD4-85CE-7CE0D0661CC4}
AppName=西洋棋入门
AppVersion={#ReleaseVersion}
VersionInfoVersion={#ReleaseVersion}
DefaultDirName={localappdata}\ChessBasics\App
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64os
ArchitecturesInstallIn64BitMode=x64os
MinVersion=10.0.19041
WizardStyle=modern
SetupIconFile={#SetupIcon}
UninstallDisplayIcon={app}\ChessBasics.exe
OutputDir={#ReleaseDir}
OutputBaseFilename=ChessBasics-Setup-{#ReleaseVersion}-x64{#OutputSuffix}
Compression=lzma2/fast
SolidCompression=yes
CloseApplications=yes

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "chinesesimplified"; MessagesFile: "ChineseSimplified.isl"
Name: "chinesetraditional"; MessagesFile: "ChineseTraditional.isl"
Name: "czech"; MessagesFile: "compiler:Languages\Czech.isl"
Name: "finnish"; MessagesFile: "compiler:Languages\Finnish.isl"
Name: "russian"; MessagesFile: "compiler:Languages\Russian.isl"
Name: "polish"; MessagesFile: "compiler:Languages\Polish.isl"
Name: "german"; MessagesFile: "compiler:Languages\German.isl"
Name: "japanese"; MessagesFile: "compiler:Languages\Japanese.isl"

[Tasks]
Name: "startmenuicon"; Description: "{cm:StartMenuShortcut}"
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; Flags: unchecked

[CustomMessages]
chinesetraditional.StartMenuShortcut=建立開始功能表捷徑
chinesetraditional.LaunchChess=開啟西洋棋入門
chinesetraditional.RuntimeError=無法安裝 Microsoft Edge WebView2 執行階段，安裝程式無法繼續。
czech.StartMenuShortcut=Vytvořit zástupce v nabídce Start
czech.LaunchChess=Spustit Chess Basics
czech.RuntimeError=Instalace Microsoft Edge WebView2 Runtime se nezdařila. Nelze pokračovat.
finnish.StartMenuShortcut=Luo pikakuvake Käynnistä-valikkoon
finnish.LaunchChess=Avaa Chess Basics
finnish.RuntimeError=Microsoft Edge WebView2 Runtime -asennus epäonnistui. Asennusta ei voi jatkaa.
russian.StartMenuShortcut=Создать ярлык в меню «Пуск»
russian.LaunchChess=Открыть Chess Basics
russian.RuntimeError=Не удалось установить Microsoft Edge WebView2 Runtime. Продолжение установки невозможно.
polish.StartMenuShortcut=Utwórz skrót w menu Start
polish.LaunchChess=Uruchom Chess Basics
polish.RuntimeError=Nie udało się zainstalować Microsoft Edge WebView2 Runtime. Nie można kontynuować instalacji.
german.StartMenuShortcut=Verknüpfung im Startmenü erstellen
german.LaunchChess=Chess Basics öffnen
german.RuntimeError=Microsoft Edge WebView2 Runtime konnte nicht installiert werden. Die Installation kann nicht fortgesetzt werden.
japanese.StartMenuShortcut=スタートメニューにショートカットを作成する
japanese.LaunchChess=Chess Basics を起動する
japanese.RuntimeError=Microsoft Edge WebView2 Runtime をインストールできないため、セットアップを続行できません。
english.StartMenuShortcut=Create a Start menu shortcut
chinesesimplified.StartMenuShortcut=创建开始菜单快捷方式
english.RuntimeError=Microsoft Edge WebView2 Runtime could not be installed. Setup cannot continue.
chinesesimplified.RuntimeError=Microsoft Edge WebView2 运行时安装失败，无法继续安装。
english.LaunchChess=Open Chess Basics
chinesesimplified.LaunchChess=打开西洋棋入门

[Files]
Source: "{#RuntimeInstaller}"; DestName: "WebView2RuntimeX64.exe"; Flags: dontcopy nocompression
Source: "{#PayloadDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{userprograms}\西洋棋入门"; Filename: "{app}\ChessBasics.exe"; WorkingDir: "{app}"; Tasks: startmenuicon
Name: "{userdesktop}\西洋棋入门"; Filename: "{app}\ChessBasics.exe"; WorkingDir: "{app}"; Tasks: desktopicon

[Registry]
Root: HKCU; Subkey: "Software\ChessBasics"; ValueType: string; ValueName: "FirstLaunchLanguage"; ValueData: "{code:AppLanguage}"

[Run]
Filename: "{app}\ChessBasics.exe"; Description: "{cm:LaunchChess}"; Flags: nowait postinstall skipifsilent

[Code]
const
  RuntimeKey = 'Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';

function AppLanguage(Param: String): String;
begin
  Result := '2';
  if ActiveLanguage = 'chinesesimplified' then Result := '0';
  if ActiveLanguage = 'chinesetraditional' then Result := '1';
  if ActiveLanguage = 'czech' then Result := '3';
  if ActiveLanguage = 'finnish' then Result := '4';
  if ActiveLanguage = 'russian' then Result := '5';
  if ActiveLanguage = 'polish' then Result := '6';
  if ActiveLanguage = 'german' then Result := '7';
  if ActiveLanguage = 'japanese' then Result := '8';
end;

function RuntimeAt(Root: Integer): Boolean;
var
  Version: String;
  Parsed: Int64;
begin
  Result := False;
  if RegQueryStringValue(Root, RuntimeKey, 'pv', Version) then
    if StrToVersion(Version, Parsed) then
      Result := ComparePackedVersion(Parsed, PackVersionComponents(131, 0, 0, 0)) >= 0;
end;

function RuntimeInstalled: Boolean;
begin
  Result := RuntimeAt(HKLM32) or RuntimeAt(HKLM64) or RuntimeAt(HKCU);
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var
  ExitCode: Integer;
begin
  Result := '';
  if RuntimeInstalled then
    Exit;

  ExtractTemporaryFile('WebView2RuntimeX64.exe');
  if Exec(ExpandConstant('{tmp}\WebView2RuntimeX64.exe'), '/silent /install', '',
    SW_HIDE, ewWaitUntilTerminated, ExitCode) and RuntimeInstalled then
    Exit;

  Log('WebView2 bootstrap exit code: ' + IntToStr(ExitCode));
  Result := CustomMessage('RuntimeError');
end;
