// روابط قاعدة البيانات علشان نقدر نحفظ ونعرض البيانات
const SUPABASE_URL = 'https://xgybrrdgqacrplykrwlm.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhneWJycmRncWFjcnBseWtyd2xtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA1NTYyMTAsImV4cCI6MjA4NjEzMjIxMH0.X9JJIfIQdi7xlssbDtfyxojCgdENPGcd-QcdVatmquU';
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);


// هاي الدالة بتشتغل لما يفتح الموقع، وبيجيب كل المنتجات من السيرفر ويعرضها
async function fetchItems() {
    const { data: items, error } = await _supabase.from('items').select('*');
    // لو صار خطأ بالاتصال، ما يكملش
    if (error) return;

    // مسح كل الفئات قبل ما نعرض البيانات الجديدة
    const cats = ['medical', 'engineering', 'tech', 'books', 'arts'];
    cats.forEach(c => document.getElementById(c + '-grid').innerHTML = '');

    // يمر على كل منتج ويعرضه في الفئة الصح
    items.forEach(item => {
        const gridId = item.category + '-grid';
        const grid = document.getElementById(gridId);
        if (grid) {
            // لو ما حطّوا صورة، يحط صورة افتراضية
            const img = item.image_url || 'https://via.placeholder.com/300x200?text=No+Image';
            grid.innerHTML += `
                <div class="col-md-3 mb-4 product-item" data-name="${item.name.toLowerCase()}">
                    <div class="card h-100 shadow-sm border-0 item-card">
                        <div class="position-relative">
                            <img src="${img}" class="card-img-top" style="height:200px; object-fit:cover;">
                            <!-- لو الجامعة مش "Other"، يظهرها كشارة -->
                            ${item.university !== 'Other' ? `<span class="badge bg-dark position-absolute top-0 end-0 m-2">${item.university}</span>` : ''}
                        </div>
                        <div class="card-body">
                            <h6 class="fw-bold mb-1">${item.name}</h6>
                            <p class="text-danger fw-bold mb-1">${item.price} ILS</p>
                            <p class="small text-muted mb-3 text-truncate">${item.description}</p>
                            <!-- زر التواصل عبر الواتساب -->
                            <a href="https://wa.me/${item.phone_number}" target="_blank" class="btn btn-success btn-sm w-100 rounded-pill">
                                <i class="fab fa-whatsapp me-1"></i> Contact Owner
                            </a>
                        </div>
                    </div>
                </div>`;
        }
    });
}


// هاي الدالة بتشتغل لما يدوس على "Publish Item"
async function addNewItem() {
    // بيجيب القيم من النموذج
    const name = document.getElementById('itemName').value;
    const price = document.getElementById('itemPrice').value;
    const phone = document.getElementById('itemPhone').value;
    const cat = document.getElementById('catInput').value;
    const img = document.getElementById('itemImg').value;
    const desc = document.getElementById('itemDesc').value;
    const uni = document.getElementById('itemUni').value;

    // لو ناقص حقل أساسي، يطلع تنبيه
    if(!name || !price || !phone) { 
        alert("Please fill the main fields!"); 
        return; 
    }

    // بيدخل البيانات لقاعدة البيانات
    const { error } = await _supabase.from('items').insert([
        { 
            name, 
            price, 
            phone_number: phone, 
            category: cat, 
            image_url: img, 
            description: desc, 
            // الجامعة بس تتحفظ لو كانت الطب أو الكتب
            university: (cat==='medical'||cat==='books')? uni : 'Other' 
        }
    ]);

    // لو ما فيش أخطاء، يقفل النافذة وينظف الحقول ويعرض البيانات الجديدة
    if (!error) {
        bootstrap.Modal.getInstance(document.getElementById('addModal')).hide();
        document.getElementById('listingForm').reset();
        fetchItems(); // يعيد جلب العناصر علشان يظهر الجديد
    }
}


// هاي الدالة بتشتغل لما يدوس على زر "+" في أي فئة
function setCategory(cat) {
    // بيحط اسم الفئة في عنوان النافذة
    document.getElementById('modalCat').innerText = cat.toUpperCase();
    // ويحفظ الفئة في حقل خفي علشان يعرف وين يدخل المنتج
    document.getElementById('catInput').value = cat;
    // لو الفئة طب أو كتب، يظهر حقل الجامعة، غير كده يخفيه
    const uniField = document.getElementById('uniField');
    if (cat === 'medical' || cat === 'books') {
        uniField.classList.remove('d-none');
    } else {
        uniField.classList.add('d-none');
    }
}


// هاي الدالة بتشتغل كل ما يكتب المستخدم في شريط البحث
function filterProducts() {
    let input = document.getElementById('mainSearch').value.toLowerCase();
    let cards = document.getElementsByClassName('product-item');
    // يمر على كل كرت ويعرضه أو يخفيه حسب الاسم
    for (let card of cards) {
        card.style.display = card.dataset.name.includes(input) ? "block" : "none";
    }
}


// لما يفتح الصفحة، يشتغل هالسطر أول شيء
window.onload = fetchItems;