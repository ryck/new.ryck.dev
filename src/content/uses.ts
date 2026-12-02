export type Tool = { name: string; description: string; url: string }

export type ToolGroup = {
  label: string
  /** Shown as the section's shell prompt */
  command: string
  tools: Array<Tool>
}

/** Hardware on the desk, and software Rick uses often and recently. */
export const toolGroups: Array<ToolGroup> = [
  {
    label: "Hardware",
    command: "system_profiler SPHardwareDataType",
    tools: [
      {
        name: "Mac mini",
        description: "Apple M4, 16 GB of memory",
        url: "https://www.apple.com/mac-mini/",
      },
      {
        name: "ASUS ProArt PA27JCV",
        description: "27-inch 5K display",
        url: "https://www.asus.com/displays-desktops/monitors/proart/proart-display-5k-pa27jcv/",
      },
      {
        name: "Bose QuietComfort Headphones",
        description: "Noise-cancelling headphones",
        url: "https://www.bose.co.uk/QC-HEADPHONEARN.html",
      },
      {
        name: "Magic Keyboard",
        description: "Keyboard with Touch ID",
        url: "https://www.apple.com/shop/mac/accessories/mice-keyboards",
      },
      {
        name: "Sanyun SW208",
        description: "Desk speakers, over USB",
        url: "https://thesanyun.com/sanyun-sw208-speaker/",
      },
      {
        name: "MX Master 3S",
        description: "Mouse",
        url: "https://www.logitech.com/en-gb/shop/p/mx-master-3s",
      },
      {
        name: "immurok IK-1",
        description: "Wireless fingerprint key",
        url: "https://immurok.com",
      },
      {
        name: "Anker PowerConf C200",
        description: "Webcam and microphone",
        url: "https://us.ankerwork.com/collections/webcam",
      },
      {
        name: "Kensington Thunderbolt 4 dock",
        description: "One cable for USB devices and Ethernet",
        url: "https://www.kensington.com/p/products/connectivity/laptop-docks-usb-accessories/",
      },
      {
        name: "iPhone 16 Pro",
        description: "Phone",
        url: "https://support.apple.com/en-gb/121031",
      },
    ],
  },
  {
    label: "Apps",
    command: "ls /Applications",
    tools: [
      {
        name: "Google Chrome",
        description: "Browser",
        url: "https://www.google.com/chrome/",
      },
      {
        name: "Ghostty",
        description: "Terminal",
        url: "https://ghostty.org",
      },
      {
        name: "Rex",
        description: "Terminal multiplexer",
        url: "https://www.superlogical.com/rex/docs",
      },
      {
        name: "Visual Studio Code",
        description: "Code editor",
        url: "https://code.visualstudio.com",
      },
      {
        name: "1Password",
        description: "Passwords and passkeys",
        url: "https://1password.com",
      },
      {
        name: "Dropbox",
        description: "Files, synced between machines",
        url: "https://www.dropbox.com",
      },
      {
        name: "Plex",
        description: "Films and series",
        url: "https://www.plex.tv",
      },
      {
        name: "WhatsApp",
        description: "Messages",
        url: "https://www.whatsapp.com",
      },
      {
        name: "Telegram",
        description: "More messages",
        url: "https://telegram.org",
      },
      {
        name: "Bear",
        description: "Notes in Markdown",
        url: "https://bear.app",
      },
    ],
  },
  {
    label: "Utilities",
    command: "ls /Applications/Utilities",
    tools: [
      {
        name: "Tinycast",
        description: "App launcher",
        url: "https://tinycast.dev",
      },
      {
        name: "Rectangle",
        description: "Window snapping with keyboard shortcuts",
        url: "https://rectangleapp.com",
      },
      {
        name: "Handy",
        description: "Speech to text",
        url: "https://handy.computer",
      },
      {
        name: "The Unarchiver",
        description: "Opens any archive format",
        url: "https://theunarchiver.com",
      },
    ],
  },
  {
    label: "Development",
    command: "history | sort | uniq -c | sort -rn",
    tools: [
      {
        name: "pnpm",
        description: "Package manager, and my most typed command",
        url: "https://pnpm.io",
      },
      {
        name: "Git",
        description: "Version control, with delta for readable diffs",
        url: "https://git-scm.com",
      },
      {
        name: "Homebrew",
        description: "Installs my apps and command-line tools",
        url: "https://brew.sh",
      },
      {
        name: "Node.js",
        description: "JavaScript runtime, installed with mise",
        url: "https://nodejs.org",
      },
      {
        name: "Claude Code",
        description: "Coding agent in the terminal",
        url: "https://claude.com/product/claude-code",
      },
    ],
  },
  {
    label: "Shell",
    command: "cat ~/.zshrc",
    tools: [
      {
        name: "Dotfiles",
        description: "Zsh, prompt, aliases and command-line tools",
        url: "https://dotfiles.ryck.dev/",
      },
    ],
  },
]
