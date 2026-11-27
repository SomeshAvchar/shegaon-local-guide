// Simple JavaScript for category filters and page actions.
var listingGrid = document.getElementById("listingGrid");
var cards = document.getElementsByClassName("listing-card");
// Admin-created listings are stored locally in demo mode and shown on this browser.
(function renderAdminAddedBusinesses(){
    var added=[]; try { added=JSON.parse(localStorage.getItem('shegaonAdminAddedBusinesses')||'[]'); if(!Array.isArray(added)) added=[]; } catch(e) { added=[]; }
    var hidden=[]; try { hidden=JSON.parse(localStorage.getItem('shegaonHiddenListings')||'[]'); if(!Array.isArray(hidden)) hidden=[]; } catch(e) { hidden=[]; }
    added.forEach(function(item){
        if(!item || hidden.indexOf(item.id)>=0) return;
        var card=document.createElement('article'); card.className='listing-card';
        card.setAttribute('data-category',item.category||'street'); card.setAttribute('data-diet','unknown'); card.setAttribute('data-dishes',''); card.setAttribute('data-id',item.id); card.setAttribute('data-name',(item.name||'').toLowerCase()); card.setAttribute('data-rating','0');
        var photo=document.createElement('div'); photo.className='listing-photo'; if(item.image) photo.style.setProperty('--listing-image', 'url("'+String(item.image).replace(/["\\]/g,'')+'")'); else photo.style.setProperty('--listing-image','linear-gradient(135deg,#ead8c2,#a96a42)');
        var label=document.createElement('span'); label.className='photo-label'; label.textContent=item.image?'BUSINESS PHOTO':'PHOTO NOT PROVIDED'; photo.appendChild(label);
        var info=document.createElement('div'); info.className='listing-info';
        var type=document.createElement('div'); type.className='listing-type'; type.textContent=item.type||'LOCAL BUSINESS';
        var title=document.createElement('h3'); title.textContent=item.name||'Local business';
        var desc=document.createElement('p'); desc.className='listing-desc'; desc.textContent=item.description||'';
        var footer=document.createElement('div'); footer.className='listing-footer'; var address=document.createElement('span'); address.textContent='📍 '+(item.address||'Shegaon'); footer.appendChild(address);
        if(item.phone){var contact=document.createElement('div');contact.className='listing-footer contact-row';var ph=document.createElement('span');ph.textContent='☎ '+item.phone;contact.appendChild(ph);info.appendChild(contact);}
        info.append(type,title,desc,footer); card.append(photo,info); document.getElementById('listingGrid').appendChild(card);
    });
})();
var emptyState = document.getElementById("emptyState");
var activeCategory = "all";
var hiddenListingIds = [];
try { hiddenListingIds = JSON.parse(localStorage.getItem("shegaonHiddenListings") || "[]"); if (!Array.isArray(hiddenListingIds)) hiddenListingIds=[]; } catch(e) { hiddenListingIds=[]; }
for (var h=0; h<cards.length; h++) { if (hiddenListingIds.indexOf(cards[h].getAttribute("data-id")) >= 0) cards[h].remove(); }
cards = document.getElementsByClassName("listing-card");

function showMessage(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.innerText = message;
    toast.classList.add("show");
    setTimeout(function() { toast.classList.remove("show"); }, 2000);
}

function filterListings() {
    var streetFoodGallery = document.getElementById("streetFoodGallery");
    if (streetFoodGallery) streetFoodGallery.hidden = activeCategory !== "street";
    var visibleCount = 0;
    for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        var category = card.getAttribute("data-category");
        card.hidden = !(activeCategory === "all" || category === activeCategory);
        if (!card.hidden) visibleCount++;
    }
    if (emptyState) emptyState.hidden = visibleCount !== 0;
}

// Category buttons show only matching listings.
var categoryButtons = document.querySelectorAll(".category-card");
for (var i = 0; i < categoryButtons.length; i++) {
    categoryButtons[i].addEventListener("click", function() {
        for (var j = 0; j < categoryButtons.length; j++) {
            categoryButtons[j].classList.remove("selected");
        }
        this.classList.add("selected");
        activeCategory = this.getAttribute("data-category");
        filterListings();
        document.getElementById("discover").scrollIntoView({behavior: "smooth"});
    });
}

// Stay links open the Hotels & Stays category.
var stayLinks = document.querySelectorAll("[data-category-link]");
for (var i = 0; i < stayLinks.length; i++) {
    stayLinks[i].addEventListener("click", function(event) {
        event.preventDefault();
        document.querySelector('.category-card[data-category="stay"]').click();
    });
}

// Sort listings by rating or name.
document.getElementById("sortSelect").addEventListener("change", function() {
    var sortType = this.value;
    var cardList = [];
    for (var i = 0; i < cards.length; i++) cardList.push(cards[i]);
    cardList.sort(function(a, b) {
        if (sortType === "rating") return Number(b.getAttribute("data-rating")) - Number(a.getAttribute("data-rating"));
        if (sortType === "name") return a.getAttribute("data-name").localeCompare(b.getAttribute("data-name"));
        return 0;
    });
    for (var i = 0; i < cardList.length; i++) listingGrid.appendChild(cardList[i]);
});

// Save or remove a listing from favourites (demo only).
var saveButtons = document.querySelectorAll(".save-btn");
for (var i = 0; i < saveButtons.length; i++) {
    saveButtons[i].addEventListener("click", function() {
        this.classList.toggle("saved");
        this.innerText = this.classList.contains("saved") ? "♥" : "♡";
        showMessage(this.classList.contains("saved") ? "Added to favourites." : "Removed from favourites.");
    });
}

// Mobile navigation menu.
document.getElementById("menuToggle").addEventListener("click", function() {
    document.getElementById("mainNav").classList.toggle("open");
});


