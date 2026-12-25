const navbar = document.querySelector(".custom-navbar");

window.addEventListener("scroll", () => {

    if(window.scrollY > 50){

        navbar.classList.add("scrolled");

    }

    else{

        navbar.classList.remove("scrolled");

    }

});


const revealElements = document.querySelectorAll('.reveal');

const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {

                const delay = entry.target.dataset.delay || 0;

                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);

                observer.unobserve(entry.target);
            }
        });
    },
    {
        threshold: 0.01
    }
);

revealElements.forEach(element => {
    observer.observe(element);
});



/*Photos*/
const featured = [

    {
        image: "images/marine-drive.JPG",
        size: "wide",
        
    },

    
    {
        image: "images/peacock-hidden.webp",
        size: "medium",
    },
    {
        image: "images/deer-bushes.webp",
        size: "medium",
    },
    {
        image: "images/eagle-snake-bite.webp",
        size: "medium",
    },


    {
        image: "images/vistara-golden.webp",
        size: "large",
        
    },
    {
        image: "images/aix737-navi.webp",
        size: "large",
    },


    {
        image: "images/tejas-symmetry.jpg",
        size: "medium",
    },
    {
        image: "images/moon-motionblur.webp",
        size: "medium",
    },
    {
        image: "images/f35-ascent.jpg",
        size: "medium",
    },
    

    {
        image: "images/herd-of-deer.webp",
        size: "large",
    },
    {
        image: "images/ganpati-landscape.webp",
        size: "large",
    },


    {
        image: "images/emirates 777 front.webp",
        size: "medium",
    },
    {
        image: "images/bittu-mother-cafe.webp",
        size: "medium",
    },
    {
        image: "images/taj-main.webp",
        size: "medium",
    },

];

const gallery = document.getElementById("featured-gallery");

if (gallery) {

    featured.forEach(function(photo){

        gallery.innerHTML += `
            <div class="gallery-item ${photo.size}">
                <img src="${photo.image}">
            </div>
        `;

    });

};


/*-------- Album Galleries (Justified Row Layout) --------*/

function getGallerySettings(width) {
    if (width < 600) {
        return { targetRowHeight: 400, gap: 8 };
    }

    if (width < 900) {
        return { targetRowHeight: 360, gap: 10 };
    }

    if (width > 1000) {
        return { targetRowHeight: 780, gap: 12 };
    }

    return { targetRowHeight: 320, gap: 12 };
}

function initJustifiedGallery(container, photoPaths) {
    Promise.all(
        photoPaths.map(src => new Promise(resolve => {
            const img = new Image();
            let settled = false;

            const finish = (result) => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                resolve(result);
            };

            const timer = setTimeout(() => finish(null), 8000);

            img.onload = () => finish({
                image: src,
                ratio: img.naturalWidth / img.naturalHeight
            });
            img.onerror = () => finish(null);
            img.src = src;
        }))
    ).then(results => {
        const loadedPhotos = results.filter(Boolean);

        // Ensure the wrapper reveals even if it was 0px tall before images loaded
        const revealWrapper = container.closest(".reveal");
        if (revealWrapper) {
            revealWrapper.classList.add("visible");
        }

        function createRow(photos, height) {
            const rowElement = document.createElement("div");
            rowElement.className = "gallery-row";

            photos.forEach(photo => {
                const item = document.createElement("div");
                item.className = "gallery-item";
                item.style.width = `${photo.ratio * height}px`;
                item.style.height = `${height}px`;
                item.innerHTML = `<img src="${photo.image}">`;
                rowElement.appendChild(item);
            });

            container.appendChild(rowElement);
        }

        function renderGallery() {
            container.innerHTML = "";
            const { targetRowHeight, gap } = getGallerySettings(container.clientWidth);

            let row = [];
            let ratioSum = 0;

            loadedPhotos.forEach(photo => {
                row.push(photo);
                ratioSum += photo.ratio;

                const availableWidth = container.clientWidth - (row.length - 1) * gap;
                const rowHeight = availableWidth / ratioSum;

                if (rowHeight <= targetRowHeight) {
                    createRow(row, rowHeight);
                    row = [];
                    ratioSum = 0;
                }
            });

            if (row.length > 0) {
                createRow(
                    row,
                    Math.min(
                        targetRowHeight,
                        (container.clientWidth - (row.length - 1) * gap) / ratioSum
                    )
                );
            }
        }

        renderGallery();

        let resizeTimer;
        window.addEventListener("resize", () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(renderGallery, 150);
        });
    });
}

if (typeof ALBUM_PHOTOS !== "undefined") {
    for (const [galleryId, photoPaths] of Object.entries(ALBUM_PHOTOS)) {
        const container = document.getElementById(galleryId);
        if (container) {
            initJustifiedGallery(container, photoPaths);
        }
    }
}


/*--------lightbox------------*/


const lightbox = document.createElement("div");

lightbox.className = "lightbox";

lightbox.innerHTML = `
    <button
        class="lightbox-close"
        aria-label="Close image"
        type="button"
    >
        &times;
    </button>

    <img
        class="lightbox-image"
        alt=""
    >
`;

document.body.appendChild(lightbox);


const lightboxImage =
    lightbox.querySelector(".lightbox-image");

const lightboxClose =
    lightbox.querySelector(".lightbox-close");



/* ---------------- OPEN ---------------- */

document.addEventListener("click", function(event) {

    const image =
        event.target.closest(".gallery-item img");

    if (!image) return;


    lightboxImage.src =
        image.currentSrc || image.src;

    lightboxImage.alt =
        image.alt || "";


    lightbox.classList.add("active");

    // Prevent page scrolling behind the lightbox
    document.body.style.overflow = "hidden";

});



/* ---------------- CLOSE FUNCTION ---------------- */

function closeLightbox() {

    lightbox.classList.remove("active");

    document.body.style.overflow = "";

}



/* ---------------- CLOSE BUTTON ---------------- */

lightboxClose.addEventListener(
    "click",
    closeLightbox
);



/* ---------------- CLICK OUTSIDE IMAGE ---------------- */

lightbox.addEventListener("click", function(event) {

    if (event.target === lightbox) {
        closeLightbox();
    }

});



/* ---------------- ESCAPE KEY ---------------- */

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {
        closeLightbox();
    }

});



/*--------copyright footer (added to every page)------------*/

const siteFooter = document.createElement("footer");

siteFooter.style.cssText =
    "padding:2.5rem 1.25rem;text-align:center;color:var(--secondary);" +
    "font-family:var(--body-font);font-size:.875rem;line-height:1.6;";

siteFooter.innerHTML = `
    © 2026 Sagar Dudhe. All Rights Reserved.<br>
    No photograph may be copied, republished or sold without written permission.
    <a href="mailto:sagar.s.dudhe@gmail.com?subject=Photo%20permission%20request"
       style="color:var(--text);">Request permission</a>
`;

document.body.appendChild(siteFooter);
