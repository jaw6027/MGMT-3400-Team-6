# Family price watchlist

The Group 6 feedback asks for distinct family profiles and a price alert when a watched item's **total**, including shipping, crosses that profile's limit. Open **Team workspace** in the storefront footer, then select **Family price watchlist**. You can also open this directory's `index.html` directly. The demo uses fictional items and shows alerts in the page. It uses browser storage and has no accounts or live retailer prices.

## Try the demo

Start with the default profiles and the sample crew tee. It begins at $18.00 plus $4.99 shipping, for a $22.99 total. Avery watches it at $20.00 and Jordan watches it at $17.00.

| Item price | Shipping | Total | Expected new alert |
| ---: | ---: | ---: | --- |
| $15.00 | $6.00 | $21.00 | None. Both totals still exceed the limits. |
| $15.01 | $4.99 | $20.00 | Avery only. The total reaches Avery's limit exactly. |
| $12.01 | $4.99 | $17.00 | Jordan only. Avery was already at or below the limit. |
| $11.00 | $4.99 | $15.99 | None. Both were already at or below their limits. |

Switch profiles to see each person's last alert and watch settings. You can add a profile with an empty watchlist, set its own limits, or remove one of its watched items. Each simulated observation applies to the selected item across profiles, and each watch is evaluated against its own limit. Unknown shipping makes the total unknown. After that, a known total establishes a new baseline before another crossing can be detected. Enter `0` for confirmed free shipping. Totals exclude tax.
