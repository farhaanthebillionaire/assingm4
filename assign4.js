// Get DOM elements
const cartTable = document.querySelector(".table-body");
const totalAmount = document.getElementById("totalAmount");

// Initialize services array and total price
const services = [];
let totalPrice = 0;

function addDelBtn(name, price, btn) {
    // Toggle button text and update services array
    if (btn.textContent.trim() === "Add Item") {
        btn.textContent = "Delete Item";
        services.push({ name, price });
    } else {
        btn.textContent = "Add Item";
        const index = services.findIndex((service) => service.name === name);
        if (index > -1) {
            services.splice(index, 1);
        }
    }

    // Update the cart table
    updateCartTable();
    
    // Toggle button classes for styling
    btn.classList.toggle("add-item");
    btn.classList.toggle("delete-item");
}

function updateCartTable() {
    // Clear the cart table
    if (cartTable) {
        cartTable.innerHTML = '';
        totalPrice = 0;

        // Add each service to the cart table
        services.forEach((service, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${service.name}</td>
                <td>₹${service.price.toFixed(2)}</td>
            `;
            cartTable.appendChild(row);
            totalPrice += service.price;
        });
    }

    // Update the total amount
    if (totalAmount) {
        totalAmount.textContent = totalPrice.toFixed(2);
        // Update the hidden total field for the form
        document.getElementById('total').value = totalPrice.toFixed(2);
    }

    // Update the hidden services field for the form
    const servicesList = services.map(service => `${service.name} (₹${service.price})`).join(', ');
    document.getElementById('services').value = servicesList;
}

function sendMail(event) {
    // Prevent the default form submission
    event.preventDefault();

    // Check if cart is empty
    if (services.length === 0) {
        alert('Please add at least one service to your cart before booking.');
        return false;
    }

    // Get form data
    const form = document.getElementById('bookingForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    // Add services to the data
    data.services = Array.from(services).map(s => `${s.name} (₹${s.price})`).join(', ');
    data.total = totalPrice.toFixed(2);

    // EmailJS configuration
    const serviceID = 'YOUR_SERVICE_ID'; // Replace with your EmailJS service ID
    const templateID = 'YOUR_TEMPLATE_ID'; // Replace with your EmailJS template ID

    // Send email using EmailJS
    emailjs.send(serviceID, templateID, data)
        .then((response) => {
            console.log('Email sent successfully!', response.status, response.text);
            alert('Your booking has been received! We will contact you shortly.');
            // Reset form and cart
            form.reset();
            services.length = 0;
            updateCartTable();
            // Reset all add item buttons
            document.querySelectorAll('.add-item').forEach(btn => {
                if (btn.textContent.trim() === 'Delete Item') {
                    btn.textContent = 'Add Item';
                    btn.classList.remove('delete-item');
                    btn.classList.add('add-item');
                }
            });
        }, (error) => {
            console.error('Failed to send email:', error);
            alert('There was an error processing your booking. Please try again later.');
        });

    return false; // Prevent form submission
}