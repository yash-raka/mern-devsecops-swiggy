import React from 'react';
// Import the 4 promotional banner images from the Photos folder
import banner1 from '../Photos/Banner1.png';
import banner2 from '../Photos/Banner2.png';
import banner3 from '../Photos/Banner3.png';
import banner4 from '../Photos/Banner4.png';

// Store banners in an array so we can render them cleanly in a loop (industry standard)
const banners = [
  { id: 1, image: banner1, alt: 'Special Food Offer 1' },
  { id: 2, image: banner2, alt: 'Special Food Offer 2' },
  { id: 3, image: banner3, alt: 'Special Food Offer 3' },
  { id: 4, image: banner4, alt: 'Special Food Offer 4' },
];

function Banner() {
  return (
    // Dark Swiggy-style offer strip with vertical padding
    <section id="offers" className="bg-dark py-4">
      <div className="container">
        {/* Bootstrap grid: 2 columns on mobile (col-6), 4 columns on desktop (col-md-3) */}
        <div className="row g-3">
          {/* Loop through the banners array to avoid repeating the same HTML 4 times */}
          {banners.map((banner) => (
            <div key={banner.id} className="col-6 col-md-3">
              <img
                src={banner.image}
                alt={banner.alt}
                className="img-fluid rounded shadow-sm w-100"
                style={{ cursor: 'pointer', objectFit: 'cover' }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Banner;