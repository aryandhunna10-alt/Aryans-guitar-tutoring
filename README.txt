ARYAN'S GUITAR TUTORING - WEBSITE
=================================
Live address (once set up): https://aryansguitartutoring.co.uk

FILES
  index.html        the page
  styles.css        colours, buttons, animations
  script.js         mobile menu, FAQs, forms, guide download
  first-7-days-electric-guitar.pdf   the free guide
  logo/             logo files + og-image.png (link preview image)
  CNAME             tells GitHub Pages your domain - don't delete
  404.html, robots.txt, sitemap.xml, favicons

1. FORMS: already connected (Web3Forms key is in index.html).
   Enquiries and guide sign-ups arrive at aryandhunna10@gmail.com.

2. PUT IT ON GITHUB PAGES
   - Upload all of these files to your GitHub repository (keep the folders).
   - Repo > Settings > Pages > Source: "Deploy from a branch",
     Branch: main, folder: / (root) > Save.
   - Custom domain: aryansguitartutoring.co.uk > Save.

3. POINT YOUR DOMAIN AT GITHUB (at your domain registrar's DNS settings)
   A records for @ (the bare domain), one each:
     185.199.108.153
     185.199.109.153
     185.199.110.153
     185.199.111.153
   CNAME record:  www  ->  YOUR-GITHUB-USERNAME.github.io
   Remove any other A/AAAA records for @ (e.g. a registrar "parking" page).
   DNS can take a few hours. Then tick "Enforce HTTPS" in Settings > Pages.

ADDING PHOTOS
   Put them in images/ and in index.html search for "PHOTO:" - each comment
   says which file goes there and the line to swap in:
     aryan-playing.jpg (landscape), aryan-portrait.jpg (square),
     hands-fretboard.jpg (square)
