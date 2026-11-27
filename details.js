// Shared reviews and customer complaints for Shegaon Eats & Stays.
// Requires supabase-config.js and the Supabase JS v2 CDN script.
var params = new URLSearchParams(window.location.search);
var placeId = params.get("id");
var selectedPlace = null;

for (var i = 0; i < places.length; i++) {
    if (places[i].id === placeId) {
        selectedPlace = places[i];
        break;
    }
}

try { var hiddenPlaceIds=JSON.parse(localStorage.getItem("shegaonHiddenListings")||"[]"); if(Array.isArray(hiddenPlaceIds) && hiddenPlaceIds.indexOf(placeId)>=0) selectedPlace=null; } catch(e) {}

var supabaseClient = null;
var supabaseReady = false;
if (window.supabase && window.SHEGAON_SUPABASE_URL && window.SHEGAON_SUPABASE_ANON_KEY &&
    window.SHEGAON_SUPABASE_URL.indexOf("YOUR_") === -1 && window.SHEGAON_SUPABASE_ANON_KEY.indexOf("YOUR_") === -1) {
    supabaseClient = window.supabase.createClient(window.SHEGAON_SUPABASE_URL, window.SHEGAON_SUPABASE_ANON_KEY);
    supabaseReady = true;
}

function getAverage(list) {
    if (list.length === 0) return null;
    var total = 0;
    for (var i = 0; i < list.length; i++) total += Number(list[i].rating);
    return (total / list.length).toFixed(1);
}

function updateRating(list) {
    var average = getAverage(list);
    var ratingBox = document.getElementById("currentRating");
    if (!ratingBox || !selectedPlace) return;
    ratingBox.innerHTML = average ? "★ " + average + " <small>Customer rating · " + list.length + " reviews</small>" :
        "★ " + selectedPlace.rating + " <small>Public listing rating · no website reviews yet</small>";
}

var detailsBox = document.getElementById("placeDetails");
if (selectedPlace) {
    var phoneText = selectedPlace.phone || "Phone number not available.";
    var callButton = selectedPlace.call ? '<a class="detail-action call-action" href="' + selectedPlace.call + '">Call business</a>' : "";
    var mapButton = selectedPlace.map ? '<a class="detail-action map-action" href="' + selectedPlace.map + '" target="_blank" rel="noopener">Get directions ↗</a>' : "";
    var foodInfo = selectedPlace.diet === "veg" ? "Vegetarian" : selectedPlace.diet === "both" ? "Veg & Non-veg" : selectedPlace.diet === "nonveg" ? "Non-vegetarian" : selectedPlace.diet === "stay" ? "Stay" : "Food type not confirmed";
    var hasRealPhoto = String(selectedPlace.photoStatus || '').toLowerCase() === 'real business photo' && !!selectedPlace.image;
    var businessPhotos = Array.isArray(selectedPlace.photos) && selectedPlace.photos.length ? selectedPlace.photos : (selectedPlace.image ? [selectedPlace.image] : []);
    var photoGallery = hasRealPhoto
        ? '<div class="real-photo-gallery" id="realPhotoGallery" hidden>' + businessPhotos.map(function (photo, index) { return '<figure class="business-photo-item"><img src="' + photo + '" alt="' + selectedPlace.name + ' business photo ' + (index + 1) + '"><figcaption>' + (index === 0 ? 'Restaurant exterior' : index === 1 ? 'Restaurant interior' : 'Business photo ' + (index + 1)) + '</figcaption></figure>'; }).join('') + '<p id="realPhotoSource">' + (selectedPlace.imageSource || 'Photos provided by the website owner.') + '</p></div>'
        : '<div class="real-photo-gallery no-real-photo" id="realPhotoGallery" hidden><p><b>Real photo is not available.</b><br>A verified photo of this business has not been added yet.</p></div>';
    detailsBox.innerHTML = '<div class="detail-content"><div class="eyebrow dark-eyebrow">' + selectedPlace.type + '</div><h1>' + selectedPlace.name + '</h1>' +
        '<p class="detail-description">' + selectedPlace.description + '</p><div class="detail-rating" id="currentRating">Loading customer rating...</div>' +
        '<div class="detail-buttons photo-action-row"><button type="button" class="detail-action map-action" id="viewPhotosBtn">View photos</button>' + mapButton + callButton + '</div>' + photoGallery +
        '<div class="detail-info"><b>Photo availability</b><p>' + (hasRealPhoto ? (businessPhotos.length > 1 ? businessPhotos.length + ' real business photos are available in View Photos.' : 'A real business photo is available in View Photos.') : 'A real photo is not available. An illustrative photo is shown on the listing card.') + '</p></div>' +
        '<div class="detail-info"><b>Food type</b><p>' + foodInfo + '</p></div>' +
        '<div class="detail-info"><b>Popular food / search words</b><p>' + selectedPlace.dishes + '</p></div>' +
        '<div class="detail-info"><b>Address</b><p>' + selectedPlace.address + '</p></div>' +
        '<div class="detail-info"><b>Phone</b><p>' + phoneText + '</p></div></div>'; 
    var viewPhotosBtn = document.getElementById('viewPhotosBtn');
    if (viewPhotosBtn) viewPhotosBtn.addEventListener('click', function () {
        var gallery = document.getElementById('realPhotoGallery');
        var opening = gallery.hidden;
        gallery.hidden = !opening;
        viewPhotosBtn.textContent = opening ? 'Hide photos' : 'View photos';
        if (opening) gallery.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    var realBusinessPhoto = document.getElementById('realBusinessPhoto');
    if (realBusinessPhoto) {
        realBusinessPhoto.addEventListener('error', function () {
            realBusinessPhoto.hidden = true;
            var sourceLabel = document.getElementById('realPhotoSource');
            if (sourceLabel) sourceLabel.hidden = true;
            var fallback = document.getElementById('photoLoadFallback');
            if (fallback) fallback.hidden = false;
            var availabilityText = document.querySelector('.detail-info p');
            if (availabilityText) availabilityText.textContent = 'A real photo is not available. The listed photo could not be loaded.';
        });
    }
    var reportPlace = document.getElementById("reportPlace");
    if (reportPlace) reportPlace.value = selectedPlace.name;
} else {
    detailsBox.innerHTML = '<div class="not-found"><h1>Place not found</h1><a class="detail-action map-action" href="index.html">Back to home</a></div>';
}

function showReviews(list) {
    var reviewList = document.getElementById("reviewList");
    if (!reviewList) return;
    reviewList.innerHTML = "";
    if (list.length === 0) {
        reviewList.innerHTML = '<p class="no-reviews">No customer reviews yet.</p>';
        return;
    }
    for (var i = 0; i < list.length; i++) {
        var card = document.createElement("div");
        card.className = "review-card";
        var title = document.createElement("b");
        title.textContent = (list[i].customer_name || list[i].name || "Customer") + " · " + "★".repeat(Number(list[i].rating));
        var message = document.createElement("p");
        message.textContent = list[i].review_text || list[i].text || "";
        card.appendChild(title);
        card.appendChild(message);
        reviewList.appendChild(card);
    }
}

async function loadReviews() {
    if (!supabaseReady) {
        updateRating([]);
        showReviews([]);
        var reviewMessage = document.getElementById("reviewMessage");
        if (reviewMessage) reviewMessage.textContent = "Online reviews are not active yet. Website owner: complete the Supabase setup in README.txt.";
        return;
    }
    var result = await supabaseClient.from("reviews").select("id, customer_name, rating, review_text, created_at").eq("place_id", placeId).order("created_at", {ascending: false}).limit(100);
    if (result.error) {
        showReviews([]);
        var msg = document.getElementById("reviewMessage");
        if (msg) msg.textContent = "Could not load reviews. Please try again later.";
        updateRating([]);
        return;
    }
    updateRating(result.data);
    showReviews(result.data);
}

var reviewForm = document.getElementById("reviewForm");
if (reviewForm) {
    reviewForm.addEventListener("submit", async function(event) {
        event.preventDefault();
        var name = document.getElementById("reviewName").value.trim();
        var rating = Number(document.getElementById("reviewRating").value);
        var reviewText = document.getElementById("reviewText").value.trim();
        var message = document.getElementById("reviewMessage");
        var button = reviewForm.querySelector("button[type='submit']");
        if (!name || !rating || !reviewText) {
            message.textContent = "Please enter your name, rating and review.";
            return;
        }
        if (!supabaseReady) {
            message.textContent = "Online saving is not configured yet. Website owner: follow the Supabase setup in README.txt.";
            return;
        }
        button.disabled = true;
        button.textContent = "Submitting...";
        var result = await supabaseClient.from("reviews").insert({place_id: placeId, place_name: selectedPlace.name, customer_name: name, rating: rating, review_text: reviewText});
        button.disabled = false;
        button.textContent = "Submit review";
        if (result.error) {
            message.textContent = "Review could not be saved. Please try again.";
            return;
        }
        reviewForm.reset();
        message.textContent = "Thank you! Your review is now saved online.";
        await loadReviews();
    });
}


// Show the complaint form only when the small Report option is clicked.
var reportToggle = document.getElementById("reportToggle");
var reportPanel = document.getElementById("reportPanel");
if (reportToggle && reportPanel) {
    reportToggle.addEventListener("click", function() {
        var isOpening = reportPanel.hidden;
        reportPanel.hidden = !isOpening;
        reportToggle.setAttribute("aria-expanded", String(isOpening));
        if (isOpening) {
            reportPanel.scrollIntoView({behavior: "smooth", block: "start"});
        }
    });
}

var reportForm = document.getElementById("reportForm");
if (reportForm) {
    reportForm.addEventListener("submit", async function(event) {
        event.preventDefault();
        var message = document.getElementById("reportMessage");
        var button = document.getElementById("reportSubmit");
        var fullName = document.getElementById("reportName").value.trim();
        var mobile = document.getElementById("reportMobile").value.trim();
        var email = document.getElementById("reportEmail").value.trim();
        var problem = document.getElementById("reportProblem").value.trim();
        var photo = document.getElementById("reportPhoto").files[0];
        var video = document.getElementById("reportVideo").files[0];
        if (!fullName || !mobile || !email || !problem) {
            message.textContent = "Please complete all required fields.";
            return;
        }
        if (!/^[+0-9() -]{8,20}$/.test(mobile)) {
            message.textContent = "Please enter a valid mobile number.";
            return;
        }
        if (photo && (!photo.type.startsWith("image/") || photo.size > 5 * 1024 * 1024)) {
            message.textContent = "Photo must be an image smaller than 5 MB.";
            return;
        }
        if (video && (!video.type.startsWith("video/") || video.size > 25 * 1024 * 1024)) {
            message.textContent = "Video must be smaller than 25 MB.";
            return;
        }
        if (!supabaseReady) {
            var localReports=[];
            try { localReports=JSON.parse(localStorage.getItem("shegaonCustomerReports")||"[]"); if(!Array.isArray(localReports))localReports=[]; } catch(e) { localReports=[]; }
            localReports.unshift({id:"RPT-"+Date.now(),placeId:placeId,placeName:selectedPlace.name,fullName:fullName,mobile:mobile,email:email,problem:problem,status:"Pending",submittedAt:new Date().toISOString(),attachmentNote:(photo||video)?"Attachments are stored only when online Supabase storage is configured.":""});
            try { localStorage.setItem("shegaonCustomerReports",JSON.stringify(localReports)); reportForm.reset(); document.getElementById("reportPlace").value=selectedPlace.name; message.textContent="Your report has been saved for admin review on this browser."; }
            catch(err) { message.textContent="Report could not be saved. Please try again."; }
            return;
        }
        button.disabled = true;
        button.textContent = "Submitting report...";
        var photoPath = null;
        var videoPath = null;
        var folder = Date.now().toString() + "-" + Math.random().toString(36).slice(2);
        var uploadError = null;
        if (photo) {
            photoPath = folder + "/photo-" + photo.name.replace(/[^a-zA-Z0-9._-]/g, "_");
            var photoUpload = await supabaseClient.storage.from("complaint-media").upload(photoPath, photo, {upsert: false, contentType: photo.type});
            if (photoUpload.error) uploadError = photoUpload.error;
        }
        if (!uploadError && video) {
            videoPath = folder + "/video-" + video.name.replace(/[^a-zA-Z0-9._-]/g, "_");
            var videoUpload = await supabaseClient.storage.from("complaint-media").upload(videoPath, video, {upsert: false, contentType: video.type});
            if (videoUpload.error) uploadError = videoUpload.error;
        }
        if (uploadError) {
            button.disabled = false;
            button.textContent = "Submit report";
            message.textContent = "Attachment upload failed. Check file size and try again.";
            return;
        }
        var reportResult = await supabaseClient.from("reports").insert({
            place_id: placeId,
            place_name: selectedPlace.name,
            full_name: fullName,
            mobile_number: mobile,
            email: email,
            problem_description: problem,
            photo_path: photoPath,
            video_path: videoPath
        });
        button.disabled = false;
        button.textContent = "Submit report";
        if (reportResult.error) {
            message.textContent = "Report could not be saved. Please try again.";
            return;
        }
        reportForm.reset();
        document.getElementById("reportPlace").value = selectedPlace.name;
        message.textContent = "Your complaint has been submitted successfully.";
    });
}

loadReviews();
