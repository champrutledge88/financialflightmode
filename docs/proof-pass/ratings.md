# Reading the Flight Report rating in GA4

Under every Flight Report the visitor sees "How useful was this Flight Report?" and five stars. A tap sends one GA4 event, `report_rating`, with one parameter, `rating`, a whole number from 1 to 5. Nothing else is sent with it: no score, no stage, no money figure. The browser keeps only a "rated" flag for that visit, so the stars do not ask twice; the rating itself is never stored on the device.

## One time setup in GA4 (Mark, about 3 minutes, before or right after launch)

GA4 only reads a custom parameter from the day it is registered. Ratings sent before this step are counted as events but their number cannot be averaged. This is a GA4 settings change, so it is yours to make; it was not made by the agent.

1. GA4, Admin, Data display, **Custom definitions**.
2. **Custom metrics** tab, **Create custom metric**.
3. Name: `Report rating`. Scope: Event. Event parameter: `rating`. Unit of measurement: Standard. Save.
4. Optional, to see the spread of 1 to 5: **Custom dimensions** tab, **Create custom dimension**. Name: `Rating value`. Scope: Event. Event parameter: `rating`. Save.

## Reading the average

1. GA4, **Explore**, **Free form**. Name it `Flight Report rating`.
2. Date range: the period you want.
3. Dimensions: add **Event name** (and **Rating value** if you made it).
4. Metrics: add **Event count** and **Report rating**.
5. Filters: Event name exactly matches `report_rating`.
6. Read the row:
   - **Number of ratings** = Event count.
   - **Average rating** = Report rating ÷ Event count. Example: Report rating 230 and Event count 50 gives 4.6.
7. With Rating value as the row dimension you see how many people chose each star.

## Updating the site's proof line

The site shows "Rated X out of 5 by N people" only when there are at least 50 ratings. To turn it on, edit `src/socialProof.js`:

```js
ratingAverage: 4.6,   // Report rating ÷ Event count, one decimal
ratingCount: 50,      // Event count
```

For "N checks run", use the Event count of `scorecard_complete` over all time and set `checksRun`. Both are hand updated; nothing reads GA4 automatically.

## Things that can make the numbers look wrong

- GA4 can hide rows with very small counts (data thresholds). Early on, wait until there are dozens of ratings.
- Visitors who block analytics are not counted.
- Ratings sent before the custom metric existed show in Event count but add nothing to Report rating, which pulls the average down. Use a date range that starts the day the metric was created.
