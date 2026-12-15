' Starts Rebel Company with no black window (runs launcher.bat hidden).
Set sh = CreateObject("WScript.Shell")
here = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
sh.Run "cmd /c """ & here & "\launcher.bat""", 0, False
