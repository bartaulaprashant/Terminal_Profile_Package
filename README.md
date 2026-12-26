# Prashant Terminal Profile

A personal CLI project that introduces me directly in your terminal.

Instead of a traditional portfolio website, this project brings a little piece of my developer identity to the command line. Run it to see my ASCII portrait, personal information, social links, and recent public GitHub activity.

## Preview

<!-- Add your terminal screenshot here -->
![Prashant Terminal Profile](./screenshots/terminal-profile.png)

*Terminal preview of my personal CLI.*

## What's Included

- **ASCII Portrait** – A character-based representation of my photograph.
- **Personal Information** – My name, professional title, and location.
- **Contact Information** – Ways to get in touch with me.
- **Social Links** – Direct links to my GitHub and LinkedIn profiles.
- **Recent GitHub Activity** – A live overview of my recent public GitHub events.

## Installation & Usage

You can run my personal CLI directly using `npx`, without permanently installing anything.

### Option 1: Run with npx (Recommended)

Make sure you have Node.js 18 or later installed.

```bash
npx prashant-terminal-profile
```

That's it! My personal profile will appear directly in your terminal.

### Option 2: Install Globally

If you want to access my profile whenever you open your terminal, install it globally:

```bash
npm install -g prashant-terminal-profile
```

Then run:

```bash
profile-npm
```

## About Me

Hi! I'm **Prashant Bartaula**, a software developer based in Kathmandu, Nepal.

I'm passionate about building software, solving problems, exploring new technologies, and continuously improving my development skills.

You can find me here:

- **GitHub:** [github.com/bartaulaprashant](https://github.com/bartaulaprashant)
- **LinkedIn:** [linkedin.com/in/prashantbartaula](https://linkedin.com/in/prashantbartaula)

## How It Works

This CLI is built with:

- Node.js
- JavaScript (ES Modules)
- PNG processing with pngjs
- GitHub Public Events API
- ANSI terminal formatting

The portrait is converted into ASCII characters at runtime. Recent public GitHub activity is retrieved through GitHub's public API.

An internet connection is required for fetching GitHub activity. My personal information and portrait are bundled with the package, so they remain available even when GitHub cannot be reached.

## Requirements

- Node.js 18 or later
- npm
- A terminal with monospace font support

A dark terminal theme is recommended for the best ASCII portrait contrast.

## License

This project is licensed under the [MIT License](./LICENSE).

---

Made with curiosity and a little bit of terminal creativity by **Prashant Bartaula**.