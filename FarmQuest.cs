using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;

internal static class FarmQuestLauncher
{
    [STAThread]
    private static void Main()
    {
        string folder = AppDomain.CurrentDomain.BaseDirectory;
        string script = Path.Combine(folder, "Abrir_FarmQuest.cmd");
        try
        {
            Process.Start(new ProcessStartInfo(script)
            {
                WorkingDirectory = folder,
                UseShellExecute = true
            });
        }
        catch (Exception)
        {
            MessageBox.Show("Mantenha Abrir_FarmQuest.cmd na mesma pasta do FarmQuest.exe.", "FarmQuest");
        }
    }
}
