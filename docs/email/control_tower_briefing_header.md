# Control Tower Briefing: Email Header Standard

**Status:** Approved by Mark on December 2, 2026 ("Add the jet mark to the Briefing email header").
**Applies to:** every Control Tower Briefing issue from #021 onward. Sent issues are not edited.
**Source:** the header of issue #020 (MailerLite campaign, custom HTML), with the text wordmark replaced by the row below.

## The rule

The first element inside the header cell is the jet mark followed by the FINANCIAL FLIGHT MODE wordmark, on one row. Everything else in the header (orange top border, issue line, headline, greeting) stays as in #020.

## The snippet

Replace this line from #020:

```html
<p style="margin:0 0 16px;color:#FF9C64;letter-spacing:2px;font-weight:bold;font-size:13px">FINANCIAL FLIGHT MODE</p>
```

with:

```html
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px"><tr>
<td style="padding:0 12px 0 0;vertical-align:middle"><img src="https://financialflightmode.com/assets/logos/ffm-jet-mark-email.png" width="96" height="31" alt="" style="display:block;border:0;outline:none;width:96px;height:31px"></td>
<td style="vertical-align:middle;color:#FF9C64;letter-spacing:2px;font-weight:bold;font-size:13px;font-family:Arial,Helvetica,sans-serif">FINANCIAL FLIGHT MODE</td>
</tr></table>
```

## Why it is built this way

- `assets/logos/ffm-jet-mark-email.png` is 288 by 94 px, shown at 96 by 31 px, so it stays sharp on high density screens. It is the cleaned trace of the jet mark in #E95C03 on a transparent background. The older `ffm-jet-mark-cropped.png` has stray edge pixels that show as a halo on the dark email background, so it is not used here.
- `alt=""` because the wordmark text sits right beside the image. When images are blocked, the header still reads FINANCIAL FLIGHT MODE.
- A table rather than flexbox, because Outlook and several webmail clients ignore flexbox.

## Check before scheduling

1. The image URL loads in a browser (it is live only after the asset is deployed from `main`).
2. Send a test to yourself and look at it on a phone with images on and with images off.
