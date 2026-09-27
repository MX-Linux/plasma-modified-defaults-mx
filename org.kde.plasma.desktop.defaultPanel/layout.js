var panel = new Panel
var panelScreen = panel.screen

// No need to set panel.location as ShellCorona::addPanel will automatically pick one available edge

// For an Icons-Only Task Manager on the bottom, *3 is too much, *2 is too little
// Round down to next highest even number since the Panel size widget only displays
// even numbers
panel.height = 2 * Math.floor(gridUnit * 2.5 / 2)

// Restrict horizontal panel to a maximum size of a 21:9 monitor
const maximumAspectRatio = 21/9;
if (panel.formFactor === "horizontal") {
    const geo = screenGeometry(panelScreen);
    const maximumWidth = Math.ceil(geo.height * maximumAspectRatio);

    if (geo.width > maximumWidth) {
        panel.alignment = "center";
        panel.minimumLength = maximumWidth;
        panel.maximumLength = maximumWidth;
    }
}

// Choose which launcher to add: org.kde.plasma.kicker or org.kde.plasma.kickoff
var launcherApplet = "org.kde.plasma.kicker"
var launcher = panel.addWidget(launcherApplet)
// Seed defaults for new layouts so they don't rely on KConfig schema defaults.
launcher.currentConfigGroup = ["General"]
if (launcherApplet === "org.kde.plasma.kickoff") {
    // Kickoff has no custom button image option; it takes an image path as its icon.
    launcher.writeConfig("icon", "/usr/share/icons/mxfcelogo-rounded.png")
} else {
    launcher.writeConfig("useCustomButtonImage", true)
    launcher.writeConfig("customButtonImage", "file:///usr/share/icons/mxfcelogo-rounded.png")
    launcher.writeConfig("icon", "start-here-kde")
}
launcher.writeConfig(
    launcherApplet === "org.kde.plasma.kickoff" ? "favorites" : "favoriteApps",
    [
        "conky-toggle.desktop",
        "libreoffice-startcenter.desktop",
        "mx-tools.desktop",
        "mx-packageinstaller.desktop",
        "Help.desktop",
        "org.kde.konsole.desktop",
        "org.kde.plasma-systemmonitor.desktop",
        "Quick_System_Info.desktop"
    ]
)
//panel.addWidget("org.kde.plasma.showActivityManager")
panel.addWidget("org.kde.plasma.pager")
var tasks = panel.addWidget("org.kde.plasma.icontasks")
// The task manager's config schema is compiled into the applet, so the shipped
// main.xml is not read; seed the MX launchers here instead.
tasks.currentConfigGroup = ["General"]
tasks.writeConfig("launchers", [
    "applications:systemsettings.desktop",
    "applications:org.kde.dolphin.desktop",
    "applications:firefox.desktop"
])
panel.addWidget("org.kde.plasma.marginsseparator")

/* Next up is determining whether to add the Input Method Panel
 * widget to the panel or not. This is done based on whether
 * the system locale's language id is a member of the following
 * white list of languages which are known to pull in one of
 * our supported IME backends when chosen during installation
 * of common distributions. */

var langIds = ["as",    // Assamese
               "bn",    // Bengali
               "bo",    // Tibetan
               "brx",   // Bodo
               "doi",   // Dogri
               "gu",    // Gujarati
               "hi",    // Hindi
               "ja",    // Japanese
               "kn",    // Kannada
               "ko",    // Korean
               "kok",   // Konkani
               "ks",    // Kashmiri
               "lep",   // Lepcha
               "mai",   // Maithili
               "ml",    // Malayalam
               "mni",   // Manipuri
               "mr",    // Marathi
               "ne",    // Nepali
               "or",    // Odia
               "pa",    // Punjabi
               "sa",    // Sanskrit
               "sat",   // Santali
               "sd",    // Sindhi
               "si",    // Sinhala
               "ta",    // Tamil
               "te",    // Telugu
               "th",    // Thai
               "ur",    // Urdu
               "vi",    // Vietnamese
               "zh_CN", // Simplified Chinese
               "zh_TW"] // Traditional Chinese

if (langIds.indexOf(languageId) != -1) {
    panel.addWidget("org.kde.plasma.kimpanel");
}

panel.addWidget("org.kde.plasma.systemtray")
panel.addWidget("org.kde.plasma.digitalclock")
panel.addWidget("org.kde.plasma.showdesktop")
