# Prompt Wrapped

[![Prompt Wrapped. Your year in prompts. A sample photo story showing 9,394 demo prompts.](assets/social.jpg)](https://maheepa98.github.io/prompt-wrapped/)

**[Make your story](https://maheepa98.github.io/prompt-wrapped/)** · Free to use and share · No account required

How many prompts did you send this year? Turn your AI activity into a photo story you can share from your phone or desktop.

## Try it

1. Open the app to explore the labelled demo. Choose **Start fresh** to enter your own numbers.
2. Add your tools and choose a year. Enter an annual total, fill in months, or choose **Import counts**. Use **Find my count** for help.
3. Choose **Create story**. Add your own photo, select a preset, then drag the widgets wherever they fit. Use **Colour** for contrast or **Move** for finer positioning.
4. **Save story** downloads a 1080 × 1920 PNG. **Share link** opens the app with fresh sample data for the next person.

On desktop, counts and the live preview appear side by side. On mobile, use **Counts** to return from the editor without losing your work. Counts and layout survive a refresh. Save your story before closing the tab.

## What counts as a prompt?

One message you send, including a follow-up. Skip AI replies. The app never signs in to your AI accounts.

- **Quick estimate** turns a normal week into a rounded yearly total. It is always labelled Estimated.
- **Manual entry** supports up to ten tools, including custom names. Use 0 for a known zero and leave missing months blank. Mark incomplete data as Partial or approximate totals as Estimate.
- **CSV** uses the in-app template for ChatGPT, Claude, Gemini, Grok and Figma. Use one row per month of your selected year. Monthly pace includes only tools with all twelve months filled.
- **JSON** accepts unzipped ChatGPT or Claude conversation files, up to 100 MB in total. Select all parts together if your export was split. The importer uses local dates, filters for user messages and skips repeated message IDs. Months outside the file’s history stay blank. It can only count what's in your file. Deleted history, edited branches and changing export formats can affect totals.

## Privacy

Your photo and activity files are processed in the current browser tab. No account, analytics or backend is required. Exported stories contain the photo and visible widgets. Check them before sharing. Never attach chat exports or private photos to issues or commits.

## Run locally

The app is plain HTML, CSS and JavaScript. Download and unzip the source, then run this command in the project directory.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000). No build or dependency installation is needed.

## Credits

Created by [Maheepa Daham Walpita](https://github.com/Maheepa98). The demo uses fictional counts and an AI-generated running photo.

Platform icons are from [LobeHub](assets/lobe-icons-MIT.txt). [Inter](assets/inter-OFL.txt) and [Barlow Condensed](assets/barlow-condensed-OFL.txt) are bundled with their font licences. Brand names and marks belong to their respective owners. This independent project has no affiliation with the featured platforms.

You are welcome to use and share the app and your exported stories.
