import express from "express";
import fetch from "node-fetch";
import { XMLParser, XMLBuilder } from "fast-xml-parser";

const app = express();
const PORT = process.env.PORT || 3000;

// RSS-källa
const RSS_URL = "https://www.hemmetsvan.se/?lab_viewport=rss";

app.get("/rss-mailchimp", async (req, res) => {
  try {
    const response = await fetch(RSS_URL);
    const xml = await response.text();

    const parser = new XMLParser({ ignoreAttributes: false });
    let rssObj = parser.parse(xml);

    rssObj.rss["@_xmlns:media"] = "http://search.yahoo.com/mrss/";

    const items = rssObj.rss.channel.item;
    items.forEach(item => {
      if (item.enclosure && item.enclosure["@_url"]) {
        let imgUrl = item.enclosure["@_url"];

        if (imgUrl.includes("format=jpg")) {
          imgUrl = imgUrl.split("?")[0] + ".jpg";
        }

        item["media:content"] = {
          "@_url": imgUrl,
          "@_medium": "image",
          "@_type": "image/jpeg",
          "@_width": "1058",
          "@_height": "478"
        };
      }
    });

    const builder = new XMLBuilder({ ignoreAttributes: false, format: true });
    const newXml = builder.build(rssObj);

    res.set("Content-Type", "application/rss+xml");
    res.send(newXml);

  } catch (error) {
    res.status(500).send("Fel: " + error.message);
  }
});

app.listen(PORT, () => {
  console.log(`Servern kör på http://localhost:${PORT}`);
});
