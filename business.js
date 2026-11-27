(function () {
  var form = document.getElementById('businessRequestForm');
  if (!form) return;
  var message = document.getElementById('businessRequestMessage');
  var STORAGE_KEY = 'shegaonBusinessRequests';
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var data = new FormData(form);
    var request = {
      id: 'REQ-' + Date.now().toString(36).toUpperCase(),
      businessName: String(data.get('businessName') || '').trim(),
      businessType: String(data.get('businessType') || '').trim(),
      ownerName: String(data.get('ownerName') || '').trim(),
      mobile: String(data.get('mobile') || '').trim(),
      address: String(data.get('address') || '').trim(),
      description: String(data.get('description') || '').trim(),
      photoUrl: String(data.get('photoUrl') || '').trim(),
      status: 'Pending',
      submittedAt: new Date().toISOString()
    };
    try {
      var requests = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(requests)) requests = [];
      requests.unshift(request);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
      form.reset();
      message.textContent = 'Thank you! Your business request has been saved for admin review.';
    } catch (error) {
      message.textContent = 'Could not save your request in this browser. Please try again.';
    }
  });
})();
