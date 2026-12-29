// Vol. 1 recap media. Photos: selected from the event photographer's set (SJ26-*),
// resized to WebP. Videos: HLS (360p + 720p, 2-second chunks) so playback starts fast.

export type RecapPhoto = { src: string; thumb: string; w: number; h: number; alt: string };
export type RecapVideo = { id: string; title: string; caption: string; duration: string; orientation: "landscape" | "portrait"; src: string; poster: string };

export const RECAP_VIDEOS: RecapVideo[] = [
  { id: "after-dark", title: "After dark", caption: "The full venue, lights up and packed out.", duration: "0:47", orientation: "landscape", src: "/vol1/videos/after-dark/master.m3u8", poster: "/vol1/videos/after-dark/poster.webp" },
  { id: "doors-to-dark", title: "Doors to dark", caption: "From the first arrivals to the night crowd.", duration: "1:53", orientation: "portrait", src: "/vol1/videos/doors-to-dark/master.m3u8", poster: "/vol1/videos/doors-to-dark/poster.webp" },
  { id: "on-the-floor", title: "On the floor", caption: "In the middle of it with the crowd.", duration: "0:50", orientation: "portrait", src: "/vol1/videos/on-the-floor/master.m3u8", poster: "/vol1/videos/on-the-floor/poster.webp" },
];

export const RECAP_PHOTOS: RecapPhoto[] = [
  {src: "/vol1/photos/sj-313.webp", thumb: "/vol1/photos/sj-313-t.webp", w: 1067, h: 1600, alt: "Fire dancer performing on stage at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-208.webp", thumb: "/vol1/photos/sj-208-t.webp", w: 1067, h: 1600, alt: "Performer on the mic in front of the Sunset Jams screen at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-228.webp", thumb: "/vol1/photos/sj-228-t.webp", w: 1067, h: 1600, alt: "Guest smiling at the Sunset Jams photo wall at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-168.webp", thumb: "/vol1/photos/sj-168-t.webp", w: 1067, h: 1600, alt: "Two friends laughing together at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-318.webp", thumb: "/vol1/photos/sj-318-t.webp", w: 1067, h: 1600, alt: "Two guests, one in a Sunset Jams jersey at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-163.webp", thumb: "/vol1/photos/sj-163-t.webp", w: 1067, h: 1600, alt: "Guest in a Sunset Jams cap at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-278.webp", thumb: "/vol1/photos/sj-278-t.webp", w: 1067, h: 1600, alt: "Guest tipping his Sunset Jams cap at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-303.webp", thumb: "/vol1/photos/sj-303-t.webp", w: 1067, h: 1600, alt: "Two friends sharing a laugh on the lounge at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-248.webp", thumb: "/vol1/photos/sj-248-t.webp", w: 1067, h: 1600, alt: "Performer smiling on stage at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-293.webp", thumb: "/vol1/photos/sj-293-t.webp", w: 1067, h: 1600, alt: "Artist performing on stage at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-343.webp", thumb: "/vol1/photos/sj-343-t.webp", w: 1067, h: 1600, alt: "Two friends at the Sunset Jams backdrop at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-353.webp", thumb: "/vol1/photos/sj-353-t.webp", w: 1067, h: 1600, alt: "Guest posing with a drink at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-338.webp", thumb: "/vol1/photos/sj-338-t.webp", w: 1067, h: 1600, alt: "Friends having fun at the backdrop at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-188.webp", thumb: "/vol1/photos/sj-188-t.webp", w: 1600, h: 1067, alt: "Group of friends in the lounge at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-10.webp", thumb: "/vol1/photos/sj-10-t.webp", w: 1600, h: 1067, alt: "Two guests relaxing in the lounge at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-238.webp", thumb: "/vol1/photos/sj-238-t.webp", w: 1067, h: 1600, alt: "Two guests with drinks at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-198.webp", thumb: "/vol1/photos/sj-198-t.webp", w: 1067, h: 1600, alt: "Guest smiling with a drink at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-158.webp", thumb: "/vol1/photos/sj-158-t.webp", w: 1067, h: 1600, alt: "Guest in sunglasses raising a cup at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-173.webp", thumb: "/vol1/photos/sj-173-t.webp", w: 1067, h: 1600, alt: "Guest throwing a peace sign at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-203.webp", thumb: "/vol1/photos/sj-203-t.webp", w: 1067, h: 1600, alt: "Guest in an orange shirt in the haze at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-218.webp", thumb: "/vol1/photos/sj-218-t.webp", w: 1067, h: 1600, alt: "Bartender at work at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-223.webp", thumb: "/vol1/photos/sj-223-t.webp", w: 1067, h: 1600, alt: "Guest in a floral shirt at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-233.webp", thumb: "/vol1/photos/sj-233-t.webp", w: 1067, h: 1600, alt: "Guest taking a sip at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-258.webp", thumb: "/vol1/photos/sj-258-t.webp", w: 1067, h: 1600, alt: "Guest by the stage screen at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-263.webp", thumb: "/vol1/photos/sj-263-t.webp", w: 1067, h: 1600, alt: "Guest taking in the view over the crowd at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-268.webp", thumb: "/vol1/photos/sj-268-t.webp", w: 1067, h: 1600, alt: "Guest relaxing on the lounge at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-273.webp", thumb: "/vol1/photos/sj-273-t.webp", w: 1067, h: 1600, alt: "Guest with a drink in the lounge at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-283.webp", thumb: "/vol1/photos/sj-283-t.webp", w: 1067, h: 1600, alt: "Guest in a teal cap at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-288.webp", thumb: "/vol1/photos/sj-288-t.webp", w: 1067, h: 1600, alt: "Guest posing in the crowd at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-298.webp", thumb: "/vol1/photos/sj-298-t.webp", w: 1067, h: 1600, alt: "Guest with a balloon at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-348.webp", thumb: "/vol1/photos/sj-348-t.webp", w: 1067, h: 1600, alt: "Two friends at their table at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-4.webp", thumb: "/vol1/photos/sj-4-t.webp", w: 1067, h: 1600, alt: "Guest in a denim dress at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-1.webp", thumb: "/vol1/photos/sj-1-t.webp", w: 1067, h: 1600, alt: "Guest with a handheld fan at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-178.webp", thumb: "/vol1/photos/sj-178-t.webp", w: 1067, h: 1600, alt: "Guest on the white lounge at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-183.webp", thumb: "/vol1/photos/sj-183-t.webp", w: 1067, h: 1600, alt: "Guest in sunglasses at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-213.webp", thumb: "/vol1/photos/sj-213-t.webp", w: 1067, h: 1600, alt: "Guest in an Adinkra-print shirt at Sunset Jams Vol. 1"},
  {src: "/vol1/photos/sj-328.webp", thumb: "/vol1/photos/sj-328-t.webp", w: 1067, h: 1600, alt: "Guest at the bar at Sunset Jams Vol. 1"},
];

export const RECAP_ALL_PHOTOS_URL = "https://drive.google.com/drive/folders/1ioImAu_EgiYll-mlqL5PGBRYLMIEDt1e";
export const RECAP_ALL_PHOTOS_COUNT = 443;
