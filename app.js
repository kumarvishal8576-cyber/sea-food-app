
// PRODUCT LIST – DATA SOURCE FOR MENU ITEMS
// Each object represents a single seafood dish.

const PRODUCTS = [ 
  {
    id: 'p1', // Unique ID used for cart & modal lookup
    title: 'Charred Lobster Tail', // Product name
    desc: 'Miso butter glaze, citrus finish — 350g', // Description shown on card & modal
    price: 145, // Price of the item
    category: 'lobster', // Used in filtering category-wise
    img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1200&auto=format&fit=crop&crop=entropy' // Product image URL
  },
  {
    id: 'p2',
    title: 'King Prawns Platter',
    desc: 'Grilled king prawns with garlic herb butter',
    price: 78,
    category: 'prawns',
    img: 'https://media-cdn.tripadvisor.com/media/photo-s/12/72/16/11/prawn-platter.jpg'
  },
  {
    id: 'p3',
    title: 'Butter Garlic Shrimp',
    desc: 'Rich butter, roasted garlic, lemon zest',
    price: 38,
    category: 'shrimp',
    img: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1200&auto=format&fit=crop&crop=entropy'
  },
  {
    id: 'p4',
    title: 'Prawns Masala Elegance',
    desc: 'Slow-cooked spices, chefs special masala',
    price: 46,
    category: 'prawns',
    img: 'https://www.bigfattummy.com/wp-content/uploads/2020/03/Prawns-Masala-Fried-05-800x800.jpg'
  },
  {
    id: 'p5',
    title: 'Grilled Sea Bass',
    desc: 'Charred skin, herb dressing, seasonal veg',
    price: 64,
    category: 'fish',
    img: 'https://images.unsplash.com/photo-1543353071-873f17a7a088?q=80&w=1200&auto=format&fit=crop&crop=entropy'
  }
];


// CART STATE – OBJECT WHERE id => quantity
// Example: { p1: 2, p3: 1 }

let CART = {}; // Stores items added to cart



// HELPER FUNCTIONS

// Short helper for selecting a single element
const $ = sel => document.querySelector(sel);

// Helper for selecting multiple elements
const $$ = sel => Array.from(document.querySelectorAll(sel));

// Escape HTML to prevent injection attacks when using innerHTML
const escapeHtml = s =>
  String(s).replace(/[&<>"]/g, c => ({ 
    '&': '&amp;', 
    '<': '&lt;', 
    '>': '&gt;', 
    '"': '&quot;' 
  }[c]));

// Format number into price (2 decimals)
const price = n => Number(n).toFixed(2);




// RENDER PRODUCTS INTO MENU GRID
// Called when: page loads, search input changes, category changes

function renderProducts() {
  
  const grid = $('#productGrid'); // Element where product cards will appear

  // Read search text (lowercased)
  const q = ($('#search')?.value || '').toLowerCase().trim();

  // Read selected category from dropdown
  const cat = ($('#category')?.value || '').trim();

  grid.innerHTML = ''; // Clear previous cards

  
  // FILTERING: Returns only products matching search + category
  const filtered = PRODUCTS.filter(p => {

    // If category is selected and this product isn't in that category → hide it
    if (cat && p.category !== cat) return false;

    // If search text doesn't match title or desc → hide product
    if (q && !(p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)))
      return false;

    return true; // otherwise show it
  });


  // If nothing matches search or category
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="muted">No items found.</div>`;
    return;
  }


  // CREATE A CARD FOR EACH PRODUCT
  for (const p of filtered) {

    // Create <article> tag for product card
    const card = document.createElement('article');
    card.className = 'card'; // CSS styling applied

    // Insert full card HTML structure
    card.innerHTML = `
      <img src="${p.img}" alt="${escapeHtml(p.title)}"> <!-- Product image -->

      <div class="meta">
        <h3>${escapeHtml(p.title)}</h3> <!-- Product title -->
        <p class="muted">${escapeHtml(p.desc)}</p> <!-- Product description -->

        <div class="price-row">

          <!-- LEFT: price + category -->
          <div>
            <div class="price">$${price(p.price)}</div>
            <div class="muted" style="font-size:12px">${p.category}</div>
          </div>

          <!-- RIGHT: Add button and View link -->
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px">

            <!-- Add to Cart button triggers addToCart() -->
            <button class="addbtn primary" onclick="addToCart('${p.id}')">Add</button>

            <!-- View link opens modal with full product details -->
            <a href="#" class="muted" onclick="openModal('${p.id}'); return false;">View</a>
          </div>
        </div>
      </div>
    `;

    grid.appendChild(card); // Add card to page
  }
}



// ADD TO CART FUNCTION
// Increases item quantity and refreshes cart panel

function addToCart(id, qty = 1) {
  CART[id] = (CART[id] || 0) + qty; // Add quantity, default 1
  renderCart(); // Update cart UI
  showToast('Added to cart'); // Show message
}




// CHANGE CART ITEM QUANTITY
// delta = +1 or -1

function changeQty(id, delta) {

  if (!CART[id]) return; // If item doesn't exist, ignore

  CART[id] = CART[id] + delta; // Increase or decrease

  if (CART[id] <= 0) delete CART[id]; // Remove from cart if zero

  renderCart(); // Update UI
}




// REMOVE ITEM ENTIRELY FROM CART

function removeItem(id) {
  delete CART[id]; // Delete property
  renderCart(); // Refresh UI
}



// =============================================================
// RENDER CART INTO SIDE PANEL
// Updates: cart items, total amount, cart badge in header
// =============================================================
function renderCart() {

  const list = $('#cartList'); // Side panel item container
  list.innerHTML = ''; // Clear existing cart items

  const ids = Object.keys(CART); // array of product ids in cart

  const totalCount = ids.reduce((s, i) => s + CART[i], 0); // calculate total item count

  $('#cartCount').textContent = totalCount; // Update cart badge in header


  // If cart empty
  if (ids.length === 0) {
    list.innerHTML = '<div class="muted">Your cart is currently empty.</div>';
    $('#cartFooter').style.display = 'none'; // Hide checkout area
    return;
  }


  let total = 0; // total bill


  // LOOP THROUGH EACH CART ITEM
  for (const id of ids) {

    const p = PRODUCTS.find(x => x.id === id); // get product details
    const qty = CART[id]; // product quantity
    const itemTotal = p.price * qty; // total for this product

    total += itemTotal; // add to bill total


    // Create cart row element
    const row = document.createElement('div');
    row.className = 'cart-item';

    // Insert cart item layout
    row.innerHTML = `
      <img src="${p.img}" alt="${escapeHtml(p.title)}"> <!-- Item thumbnail -->

      <div style="flex:1">

        <!-- NAME + DESCRIPTION AND PRICE -->
        <div style="display:flex;justify-content:space-between;align-items:center">

          <div>
            <strong>${escapeHtml(p.title)}</strong> <!-- Product name -->
            <div class="muted" style="font-size:13px">${escapeHtml(p.desc)}</div>
          </div>

          <div style="text-align:right">
            <div style="font-weight:800;color:var(--accent)">$${price(itemTotal)}</div> <!-- total price -->
            <div class="muted" style="font-size:12px">$${price(p.price)} each</div> <!-- per item price -->
          </div>

        </div>

        <!-- QUANTITY BUTTONS AND REMOVE BUTTON -->
        <div style="margin-top:8px;display:flex;justify-content:flex-end;align-items:center;gap:8px">

          <div class="qty">
            <button onclick="changeQty('${id}', -1)">−</button> <!-- decrease -->
            <span style="min-width:22px;text-align:center">${qty}</span> <!-- qty display -->
            <button onclick="changeQty('${id}', 1)">+</button> <!-- increase -->
          </div>

          <button class="btn ghost" style="margin-left:8px;padding:8px 10px" onclick="removeItem('${id}')">Remove</button>
        </div>

      </div>
    `;

    list.appendChild(row); // Add row to cart
  }


  $('#totalAmount').textContent = `$${price(total)}`; // Set total price

  $('#cartFooter').style.display = 'block'; // Show checkout area
}



// =============================================================
// OPEN MODAL WITH PRODUCT DETAILS
// =============================================================
function openModal(id) {

  const p = PRODUCTS.find(x => x.id === id); // Find selected product
  if (!p) return; // If not found, exit

  const back = $('#modalBack'); // Modal background overlay
  const content = $('#modalContent'); // Modal content box


  // Insert modal HTML layout
  content.innerHTML = `
    <img src="${p.img}" alt="${escapeHtml(p.title)}">

    <div>
      <h3 style="margin-top:0">${escapeHtml(p.title)}</h3>
      <p class="muted">${escapeHtml(p.desc)}</p>

      <div style="font-weight:800;color:var(--accent);font-size:18px">
        $${price(p.price)}
      </div>

      <div style="margin-top:12px;display:flex;gap:10px">

        <!-- Add item, then close modal -->
        <button class="btn primary" onclick="addToCart('${p.id}'); closeModal()">Order Now</button>

        <!-- Close modal -->
        <button class="btn ghost" onclick="closeModal()">Close</button>

      </div>
    </div>
  `;


  back.style.display = 'flex'; // Show modal
  back.setAttribute('aria-hidden', 'false'); // Accessibility
}



// =============================================================
// CLOSE MODAL
// =============================================================
function closeModal() {
  $('#modalBack').style.display = 'none';
  $('#modalBack').setAttribute('aria-hidden', 'true');
}



// =============================================================
// PAGE NAVIGATION – hides all sections and shows selected one
// Called by clicking nav menu links
// =============================================================
function showPage(page) {

  // Hide all page sections
  $$('.page').forEach(p => (p.style.display = 'none'));

  // Show selected section
  const el = document.getElementById(page);
  if (el) el.style.display = 'block';

  // Remove 'active' highlight from all nav links
  $$('.navlink').forEach(a => a.classList.remove('active'));

  // Add active class to selected nav link
  const active = $(`.navlink[data-target="${page}"]`);
  if (active) active.classList.add('active');

  // Scroll page to top
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // If mobile menu is open, close it
  if ($('#mainNav').classList.contains('open')) toggleMenu();
}



// =============================================================
// TOGGLE MOBILE NAV MENU
// =============================================================
function toggleMenu() {
  const nav = $('#mainNav');
  nav.classList.toggle('open'); // Add/remove 'open' CSS class

  // If open, show it; if not, fallback to default stylesheet
  nav.style.display = nav.classList.contains('open') ? 'flex' : '';
}



// =============================================================
// CHECKOUT FUNCTION (DEMO)
// =============================================================
function openCheckout() {

  const total = $('#totalAmount').textContent; // Read final price

  // Display browser confirm box
  if (!confirm(`Confirm order for ${total}?`)) return;

  showToast('Order placed — thanks! (demo)');

  CART = {}; // Clear cart
  renderCart(); // Refresh UI
}



// =============================================================
// LOGIN FUNCTION (DEMO ONLY)
// =============================================================
function fakeLogin() {

  const e = $('#loginEmail').value || 'guest@demo'; // read email input
  showToast(`Welcome back — ${e}`); // display welcome message

  showPage('menu'); // redirect to menu page after login
}



// =============================================================
// TOAST MESSAGE BOX – small notification popup
// =============================================================
let toastTimer = null;

function showToast(msg) {

  const t = $('#toast'); // The toast element

  t.textContent = msg; // Set its message
  t.style.display = 'block'; // Show it

  clearTimeout(toastTimer); // Cancel existing timer if any

  // Auto-hide after 2.2 seconds
  toastTimer = setTimeout(() => {
    t.style.display = 'none';
  }, 2200);
}



// =============================================================
// INITIALIZATION – runs WHEN PAGE LOADS
// =============================================================
window.addEventListener('load', () => {

  renderProducts(); // Show menu items initially
  renderCart(); // Update cart state display

  // Add click listeners to nav links for page switching
  $$('.navlink').forEach(a =>
    a.addEventListener('click', () => 
      showPage(a.getAttribute('data-target'))
    )
  );

  // Hamburger menu button event
  $('#menuToggle')?.addEventListener('click', toggleMenu);

  // Cart button → scrolls to cart (mobile) or animate panel (desktop)
  $('#cartBtn')?.addEventListener('click', () => {

    // MOBILE VIEW
    if (window.innerWidth < 860) {

      window.scrollTo({
        top: document.querySelector('.side-panel').offsetTop - 20,
        behavior: 'smooth'
      });

      showToast('Scroll to cart (mobile)');
    }

    // DESKTOP VIEW: small animation bounce effect
    else {
      const el = document.querySelector('.side-panel');

      el.animate(
        [
          { transform: 'translateY(0)' },
          { transform: 'translateY(-6px)' },
          { transform: 'translateY(0)' }
        ],
        { duration: 400 }
      );
    }
  });

  // Clicking outside modal closes modal
  $('#modalBack')?.addEventListener('click', e => {
    if (e.target === $('#modalBack')) closeModal();
  });

  // "/" key focuses search bar (quick search shortcut)
  window.addEventListener('keydown', e => {
    if (e.key === '/') {
      e.preventDefault();
      $('#search')?.focus();
    }
  });

});
