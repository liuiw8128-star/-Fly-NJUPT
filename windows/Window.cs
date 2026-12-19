using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

static class Program {
    internal static byte[] Bytes(string resource) {
        using (Stream input = Assembly.GetExecutingAssembly().GetManifestResourceStream(resource))
        using (var output = new MemoryStream()) { input.CopyTo(output); return output.ToArray(); }
    }
    static Assembly Resolve(object sender, ResolveEventArgs args) {
        string name = new AssemblyName(args.Name).Name;
        if (name != "Microsoft.Web.WebView2.Core" && name != "Microsoft.Web.WebView2.WinForms") return null;
        return Assembly.Load(Bytes(name + ".dll"));
    }
    [STAThread]
    static void Main() {
        AppDomain.CurrentDomain.AssemblyResolve += Resolve;
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Run();
    }
    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    static void Run() { Application.Run(new GameWindow()); }
}
sealed class GameWindow : Form {
    const string Url = "https://fly-njupt.invalid/";
    readonly WebView2 view = new WebView2();
    FormWindowState priorState;
    Rectangle priorBounds;
#if TEST
    static string log = Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"test.log");
    protected override bool ShowWithoutActivation { get { return true; } }
#endif
    public GameWindow() {
        Text = "飞越南邮";
        StartPosition = FormStartPosition.CenterScreen;
        ClientSize = new Size(1120,700);
        MinimumSize = new Size(640,400);
#if TEST
        ShowInTaskbar = false; Opacity = 0;
        File.WriteAllText(log, "Starting\r\n");
#endif
        view.Dock = DockStyle.Fill;
        Controls.Add(view);
    }
    void Fail(Exception error) {
#if TEST
        File.AppendAllText(log, error.ToString());
#else
        MessageBox.Show(this,"无法启动游戏，请确认已安装 Microsoft Edge WebView2 运行时。\n"+error.Message, Text);
#endif
        Close();
    }
    protected override async void OnLoad(EventArgs e) {
        base.OnLoad(e);
        try {
#if TEST
            string home = Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"qa");
#else
            string home = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"FlyNJUPT");
#endif
            string path = Path.Combine(home,"Loader-"+typeof(CoreWebView2Environment).Assembly.GetName().Version);
            Directory.CreateDirectory(path);
            string loader = Path.Combine(path,"WebView2Loader.dll");
            byte[] data = Program.Bytes("WebView2Loader.dll");
            if (!File.Exists(loader)) {
                using (FileStream stream = new FileStream(loader,FileMode.CreateNew,FileAccess.Write,FileShare.None))
                    stream.Write(data,0,data.Length);
            }
            if (!System.Linq.Enumerable.SequenceEqual(data,File.ReadAllBytes(loader)))
                throw new InvalidDataException("WebView2 加载器校验失败。");
            CoreWebView2Environment.SetLoaderDllFolderPath(path);
            // 只作用于游戏的 WebView2 环境，保留用户在日常 Edge 窗口中的鼠标手势。
            var options = new CoreWebView2EnvironmentOptions();
            options.AdditionalBrowserArguments = "--disable-features=msEdgeMouseGestureSupported,msEdgeMouseGestureDefaultEnabled --enable-features=kEdgeMouseGestureDisabledInCN";
            var env = await CoreWebView2Environment.CreateAsync(null,Path.Combine(home,"Profile"),options);
            if (IsDisposed) return;
            await view.EnsureCoreWebView2Async(env);
            if (IsDisposed) return;
            var web = view.CoreWebView2;
            web.Settings.AreBrowserAcceleratorKeysEnabled = false;
            web.Settings.AreDefaultContextMenusEnabled = false;
            web.Settings.IsStatusBarEnabled = false;
            web.Settings.IsZoomControlEnabled = false;
            web.Settings.AreDevToolsEnabled = false;
            web.NewWindowRequested += (s,args) => { args.Handled = true; };
            web.NavigationStarting += (s,args) => {
                if (!args.Uri.StartsWith(Url,StringComparison.OrdinalIgnoreCase)) args.Cancel = true;
            };
            web.AddWebResourceRequestedFilter("https://fly-njupt.invalid/*", CoreWebView2WebResourceContext.All);
            web.WebResourceRequested += (s,args) => {
                args.Response = env.CreateWebResourceResponse(new MemoryStream(Program.Bytes("game.html"),false),
                  200,"OK","Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store");
            };
            web.ContainsFullScreenElementChanged += (s,args) => {
                if (web.ContainsFullScreenElement) {
                    priorState = WindowState;
                    priorBounds = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
                    var area = Screen.FromControl(this).Bounds;
                    WindowState = FormWindowState.Normal;
                    FormBorderStyle = FormBorderStyle.None;
                    Bounds = area;
                } else {
                    FormBorderStyle = FormBorderStyle.Sizable;
                    Bounds = priorBounds;
                    WindowState = priorState;
                }
            };
#if TEST
            web.NavigationCompleted += async (s,args) => {
                try { await Check(web); Close(); } catch (Exception ex) { Fail(ex); }
            };
#else
            view.Focus();
#endif
            web.Navigate(Url);
        } catch (Exception ex) { if (!IsDisposed) Fail(ex); }
    }
#if TEST
    static async Task Check(CoreWebView2 web) {
        for (int i=0;i<120;i++) {
            if (await web.ExecuteScriptAsync("document.getElementById('load')?.hidden")=="true") break;
            await Task.Delay(160);
        }
        File.AppendAllText(log,"Game: "+await web.ExecuteScriptAsync("document.title+' · '+document.getElementById('load').hidden")+"\r\n");
        File.AppendAllText(log, "Browser accelerators: "+web.Settings.AreBrowserAcceleratorKeysEnabled+"\r\n");
        File.AppendAllText(log, "Context menus: "+web.Settings.AreDefaultContextMenusEnabled+"\r\n");
        File.AppendAllText(log, "Runtime: "+web.Environment.BrowserVersionString+"\r\n");
        await web.ExecuteScriptAsync("document.getElementById('people').click(); document.querySelector('#routes button').click(); window.rec=[]; window.addEventListener('keydown',e=>rec.push([e.code,e.ctrlKey,e.defaultPrevented]))");
        await Task.Delay(360);
        await web.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent","{\"type\":\"mousePressed\",\"button\":\"right\",\"buttons\":2,\"x\":380,\"y\":312,\"clickCount\":1}");
        await Task.Delay(190);
        File.AppendAllText(log,"Guard: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        for (int i = 1; i <= 8; i++)
            await web.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent","{\"type\":\"mouseMoved\",\"button\":\"right\",\"buttons\":2,\"x\":"+(380+32*i)+",\"y\":312}");
        await web.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent","{\"type\":\"mouseReleased\",\"button\":\"right\",\"buttons\":0,\"x\":636,\"y\":312,\"clickCount\":1}");
        await Task.Delay(250);
        File.AppendAllText(log,"After right drag: "+await web.ExecuteScriptAsync("[location.href,document.getElementById('action').textContent]")+"\r\n");
        await web.ExecuteScriptAsync("window.qaJump=()=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',key:' ',cancelable:true})); window.dispatchEvent(new KeyboardEvent('keyup',{code:'Space',key:' '}))};qaJump()");
        await Task.Delay(540);
        File.AppendAllText(log,"Jump first: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        File.AppendAllText(log,"Height dock: "+await web.ExecuteScriptAsync("(()=>{const h=document.getElementById('heightSlider'),p=document.getElementById('paceSlider');h.value=8;h.dispatchEvent(new Event('input'));return [h.getBoundingClientRect().bottom<=p.getBoundingClientRect().top,document.getElementById('heightReadout').textContent,document.getElementById('jumpHeight').value,p.value]})()")+"\r\n");
        await web.ExecuteScriptAsync("document.getElementById('resetHeight').click()");

        await Task.Delay(1370);
        File.AppendAllText(log,"Game input area: "+await web.ExecuteScriptAsync("[innerWidth,innerHeight,document.elementFromPoint(300,185)?.id]")+"\r\n");
        await web.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent","{\"type\":\"mousePressed\",\"button\":\"left\",\"buttons\":1,\"x\":300,\"y\":185,\"clickCount\":1}");
        await Task.Delay(190);
        File.AppendAllText(log,"Mouse down: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        await web.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent","{\"type\":\"mouseReleased\",\"button\":\"left\",\"buttons\":0,\"x\":300,\"y\":185,\"clickCount\":1}");
        File.AppendAllText(log,"Slider: "+await web.ExecuteScriptAsync("let cur=document.getElementById('paceSlider');cur.value=7.4;cur.dispatchEvent(new Event('input'));[cur.getBoundingClientRect().right,document.getElementById('runSpeed').value]")+"\r\n");
        await Task.Delay(600);
        await web.ExecuteScriptAsync("document.querySelector('#resetPace').click()");
        await web.CallDevToolsProtocolMethodAsync("Input.dispatchKeyEvent","{\"type\":\"rawKeyDown\",\"code\":\"ControlLeft\",\"key\":\"Control\",\"windowsVirtualKeyCode\":17,\"modifiers\":2}");
        await web.CallDevToolsProtocolMethodAsync("Input.dispatchKeyEvent","{\"type\":\"rawKeyDown\",\"code\":\"KeyW\",\"key\":\"w\",\"windowsVirtualKeyCode\":87,\"modifiers\":2}");
        await Task.Delay(500);
        File.AppendAllText(log,"Ctrl+W: "+await web.ExecuteScriptAsync("[rec,document.getElementById('action').textContent]")+"\r\n");
        await web.CallDevToolsProtocolMethodAsync("Input.dispatchKeyEvent","{\"type\":\"keyUp\",\"code\":\"ControlLeft\",\"key\":\"Control\",\"windowsVirtualKeyCode\":17,\"modifiers\":0}");
        await Task.Delay(400);
        File.AppendAllText(log,"Release Ctrl: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        await web.ExecuteScriptAsync("window.pressW=(type)=>window.dispatchEvent(new KeyboardEvent(type,{code:'KeyW',key:'w',cancelable:true})); pressW('keyup');");
        await Task.Delay(420);
        await web.ExecuteScriptAsync("pressW('keydown');pressW('keyup');pressW('keydown')");
        await Task.Delay(680);
        File.AppendAllText(log,"Double W: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        await web.ExecuteScriptAsync("window.toggleV=()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyV',key:'v'}));toggleV()");
        await Task.Delay(510);
        File.AppendAllText(log,"Switch V: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        await web.ExecuteScriptAsync("window.shiftSlide=(type)=>window.dispatchEvent(new KeyboardEvent(type,{code:'ShiftLeft',key:'Shift',shiftKey:type==='keydown',cancelable:true}));shiftSlide('keydown')");
        await Task.Delay(355);
        File.AppendAllText(log,"Slide: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        await Task.Delay(880);
        File.AppendAllText(log,"Hold Shift: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        await web.ExecuteScriptAsync("shiftSlide('keyup')");
        await Task.Delay(450);
        File.AppendAllText(log,"Release Shift: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        await web.ExecuteScriptAsync("toggleV();pressW('keyup');window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyA',key:'a'}))");
        await Task.Delay(570);
        File.AppendAllText(log,"Release W, holding A: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        await web.ExecuteScriptAsync("window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyA',key:'a'}));window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ',key:'q'}));");
        await Task.Delay(180);
        File.AppendAllText(log,"Dodge: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        await Task.Delay(500);
        await web.ExecuteScriptAsync("window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',key:'e'}))");
        await Task.Delay(350);
        File.AppendAllText(log,"Kick: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        await Task.Delay(630);

        File.AppendAllText(log,"HUD: "+await web.ExecuteScriptAsync("[!!document.getElementById('fightMeters'),document.getElementById('runSpeed').min,document.getElementById('runSpeed').max,document.getElementById('runSpeed').defaultValue]")+"\r\n");
        await web.ExecuteScriptAsync("document.getElementById('swap').click();document.querySelector('#routes button').click()");
        await Task.Delay(180);
        await web.ExecuteScriptAsync("document.querySelector('#pov').click()");
        await Task.Delay(220);
        File.AppendAllText(log,"View C: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        await web.ExecuteScriptAsync("qaJump()");
        await Task.Delay(560);
        File.AppendAllText(log,"Jump third: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");
        await web.ExecuteScriptAsync("qaJump()");
        await Task.Delay(240);
        File.AppendAllText(log,"Second jump: "+await web.ExecuteScriptAsync("[document.getElementById('action').textContent,document.querySelector('#jumpHeight').value,document.querySelector('#walkHint').textContent]")+"\r\n");
        await Task.Delay(1350);
        File.AppendAllText(log,"Landing: "+await web.ExecuteScriptAsync("document.getElementById('action').textContent")+"\r\n");


    }
#endif
}





