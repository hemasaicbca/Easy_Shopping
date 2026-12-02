const groups = [
  ['Skincare', 'Face Serums', 'close-up-of-a-dropper-with-skincare-serum-30229017', [
    ['Hyaluronic Hydration Serum', 649, 'A lightweight 30 ml hydrating serum for layering under moisturizer.'],
    ['Niacinamide Balance Serum', 599, 'A 30 ml water-based facial serum for a simple daily routine.'],
    ['Vitamin C Brightening Serum', 849, 'A 30 ml facial serum packaged in a dropper bottle for measured application.'],
    ['Peptide Smoothing Serum', 949, 'A 30 ml leave-on peptide serum with a light, silky finish.'],
    ['Centella Calming Serum', 729, 'A 30 ml centella facial serum with a fragrance-free formula.']
  ]],
  ['Skincare', 'Face Creams', 'jar-of-moisturiser-24602070', [
    ['Ceramide Barrier Face Cream', 799, 'A 50 g facial moisturizer with ceramides and a rich texture.'],
    ['Oat Comfort Night Cream', 699, 'A 50 g oat-based moisturizing cream for an evening routine.'],
    ['Daily Squalane Face Cream', 829, 'A 50 g daily facial cream with a soft, moisturizing finish.'],
    ['Aloe Gel Face Cream', 499, 'A 50 g aloe gel cream with a light texture for daytime use.'],
    ['Shea Overnight Face Cream', 759, 'A 50 g shea-based cream designed for a richer evening layer.']
  ]],
  ['Watches', 'Leather Strap Watches', 'close-up-photograph-of-a-wristwatch-13102350', [
    ['Cedar Classic Leather Watch', 2699, 'A round quartz watch with a brown leather strap and Roman numeral dial.'],
    ['Regent Ivory Dial Watch', 3299, 'A leather-strap dress watch with an ivory dial and slim case.'],
    ['Briar Small Case Watch', 2899, 'A compact 33 mm quartz watch with a buckled leather strap.'],
    ['Avenue Date Dial Watch', 3799, 'An analog watch with a date window and a stitched leather strap.'],
    ['Harbour Brown Strap Watch', 3199, 'A mid-size quartz watch with a brown leather band and brushed case.']
  ]],
  ['Watches', 'Steel Bracelet Watches', 'silver-linked-bracelet-silver-and-black-round-chronograph-watch-190819', [
    ['Meridian Steel Chronograph', 5999, 'A steel bracelet watch with a dark chronograph dial and clasp.'],
    ['Metro Silver Link Watch', 4099, 'A quartz wristwatch with a silver-tone link bracelet and dark dial.'],
    ['Signal Steel Date Watch', 4299, 'A linked steel wristwatch with a date window and luminous hands.'],
    ['Atlas Sport Chronograph', 6499, 'A bracelet chronograph with a black dial and a textured bezel.'],
    ['Northline Compact Steel Watch', 3599, 'A compact steel bracelet watch with a clean, easy-to-read dial.']
  ]],
  ['Home & Living', 'Upholstered Sofas', 'a-sofa-in-a-room-19416998', [
    ['Ashford Three-Seater Sofa', 29999, 'A three-seat upholstered sofa with removable cushion covers.'],
    ['Nook Two-Seater Sofa', 21999, 'A compact upholstered sofa with track arms for smaller living rooms.'],
    ['Haven Deep-Seat Sofa', 34999, 'A deep upholstered sofa with loose seat cushions and rounded corners.'],
    ['Elm Apartment Sofa', 24999, 'An upholstered apartment sofa with a firm seat and raised legs.'],
    ['Rowan Low-Arm Sofa', 31999, 'A fabric sofa with low arms and a wide seat for everyday lounging.']
  ]],
  ['Home & Living', 'Wooden Desks', 'cozy-minimalist-home-office-with-wooden-desk-28668434', [
    ['Cove Compact Writing Desk', 6999, 'A 100 cm wooden writing desk sized for a compact workstation.'],
    ['Harper Oak Finish Work Desk', 10999, 'A 120 cm wooden desk with a warm oak finish and cable opening.'],
    ['Marlow Drawer Writing Desk', 12999, 'A wooden writing desk with a shallow drawer for stationery.'],
    ['Studio Wide Work Desk', 15999, 'A 150 cm wooden desk with space for a laptop and display.'],
    ['Linden Narrow Console Desk', 8499, 'A narrow wooden desk with a smooth writing surface for tight rooms.']
  ]],
  ['Fashion', 'Casual Sneakers', 'photo-of-sneakers-on-white-background-2529148', [
    ['Daybreak Low-Top Sneakers', 1999, 'Low-top lace-up sneakers with a lightly cushioned everyday sole.'],
    ['Courtline Casual Sneakers', 2499, 'Court-inspired lace-ups with a padded ankle collar and rubber outsole.'],
    ['Sidewalk Canvas Sneakers', 1599, 'Lightweight canvas lace-ups with a flexible sole.'],
    ['Weekender Lace-Up Sneakers', 2199, 'Casual low-top sneakers with a removable cushioned footbed.'],
    ['City Step Everyday Sneakers', 2699, 'Everyday lace-ups with a reinforced heel and textured outsole.']
  ]],
  ['Fashion', 'Denim Jeans', 'pile-of-denim-jeans-2129970', [
    ['Indigo Straight-Leg Jeans', 1799, 'Mid-rise straight-leg denim with five-pocket construction.'],
    ['Harbour Relaxed Fit Jeans', 1999, 'Relaxed blue denim with extra room through the seat and thigh.'],
    ['Canyon Slim Taper Jeans', 2199, 'Blue stretch denim with a tapered opening and slim fit.'],
    ['Weekend Wide-Leg Jeans', 2299, 'High-rise blue denim with a wide leg and structured waistband.'],
    ['Dusk Vintage Wash Jeans', 1899, 'Washed blue denim with a straight silhouette and button closure.']
  ]]
];

export const catalogue = groups.flatMap(([category, subcategory, sourceSlug, entries], group) => {
  const photoId = sourceSlug.split('-').at(-1);
  const image = `https://images.pexels.com/photos/${photoId}/pexels-photo-${photoId}.jpeg?auto=compress&cs=tinysrgb&w=800`;
  return entries.map(([name, price, description], index) => ({
    sku: `ES-CAT-${group + 1}-${index + 1}`,
    category, subcategory, name, price, description,
    stock: group < 4 ? 30 : 12, lowStockThreshold: 5, featured: index === 0,
    rating: 0, numReviews: 0, images: [image],
    imageMetadata: { source: `https://www.pexels.com/photo/${sourceSlug}/`, license: 'https://www.pexels.com/license/', representative: true }
  }));
});
