let skills = [];

const API_BASE_URL = 'http://localhost:3000/api';

async function fetchSkills() {
    try {
        const response = await fetch(`${API_BASE_URL}/skills`);
        if (!response.ok) {
            throw new Error('Failed to fetch skills');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching skills:', error);
        throw error;
    }
}

async function createSkill(skillData) {
    try {
        const response = await fetch(`${API_BASE_URL}/skills`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(skillData),
        });
        if (!response.ok) {
            throw new Error('Failed to create skill');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error creating skill:', error);
        throw error;
    }
}

window.apiService = { fetchSkills, createSkill };


async function initializeApp() {
    try {
        skills = await fetchSkills();
        renderSkills(skills);
    } catch (error) {
        console.error('Error loading skills:', error);
        document.getElementById('skills-container').innerHTML =
            '<p>Error loading skills. Please try again later.</p>';
    }
}

function filterSkillsByCategory(skills, category) {
    if (category === 'All') {
        return skills;
    }
    return skills.filter(skill => skill.category === category);
}

function renderSkills(skillsToDisplay) {
    const container = document.getElementById('skills-container');
    container.innerHTML = '';

    skillsToDisplay.forEach(skill => {
        const card = document.createElement('div');
        card.classList.add('card');
        card.innerHTML = `
      <h3>${skill.title}</h3>
      <p>${skill.category}</p>
      <span class="price">$${skill.price}/hour</span>
    `;

        card.addEventListener('click', () => {
            alert('More information: ' + skill.title);
        });

        container.appendChild(card);
    });
}

function calculateTotalCost(hourlyRate, hours) {
    return hourlyRate * hours;
}

function matchSkillsToUser(userNeeds, skills) {
    return skills.filter(skill =>
        skill.category === userNeeds.category && skill.price <= userNeeds.maxPrice
    );
}

document.getElementById('calculate-btn').addEventListener('click', function () {
    const rate = parseFloat(document.getElementById('hourly-rate').value);
    const hours = parseFloat(document.getElementById('hours').value);
    const result = document.getElementById('cost-result');

    if (isNaN(rate) || isNaN(hours)) {
        result.textContent = 'Please enter valid numbers';
        return;
    }

    const totalCost = calculateTotalCost(rate, hours);
    result.textContent = `Total Cost: $${totalCost.toFixed(2)}`;
});

document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', () => {
        alert('More information: ' + card.querySelector('h3').textContent);
    });
});

document.getElementById('filter-all').addEventListener('click', function () {
    const filtered = filterSkillsByCategory(skills, 'All');
    renderSkills(filtered);
});

document.getElementById('filter-programming').addEventListener('click', function () {
    const filtered = filterSkillsByCategory(skills, 'Programming');
    renderSkills(filtered);
});

document.getElementById('filter-music').addEventListener('click', function () {
    const filtered = filterSkillsByCategory(skills, 'Music');
    renderSkills(filtered);
});
document.getElementById('filter-career').addEventListener('click', function () {
    const filtered = filterSkillsByCategory(skills, 'Career');
    renderSkills(filtered);
});

document.getElementById('match-btn').addEventListener('click', function () {
    const category = document.getElementById('category-preference').value;
    const maxPrice = parseFloat(document.getElementById('max-price').value);
    const resultsContainer = document.getElementById('match-results');

    if (!category || isNaN(maxPrice)) {
        resultsContainer.innerHTML = '<p>Please select a category and enter a valid price</p>';
        return;
    }

    const userNeeds = { category: category, maxPrice: maxPrice };
    const matches = matchSkillsToUser(userNeeds, skills);

    if (matches.length === 0) {
        resultsContainer.innerHTML = '<p>No matches found</p>';
        return;
    }

    resultsContainer.innerHTML = '<h3>Your Matches:</h3>';
    matches.forEach(skill => {
        const matchCard = document.createElement('div');
        matchCard.classList.add('match-card');
        matchCard.innerHTML = `
      <h4>${skill.title}</h4>
      <p>${skill.category}</p>
      <span class="price">$${skill.price}/hour</span>
    `;
        resultsContainer.appendChild(matchCard);
    });
});

document.getElementById('add-skill-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    const formResult = document.getElementById('form-result');

    const skillData = {
        title: document.getElementById('skill-title').value,
        category: document.getElementById('skill-category').value,
        price: parseFloat(document.getElementById('skill-price').value),
        description: document.getElementById('skill-description').value
    };

    try {
        await createSkill(skillData);
        formResult.textContent = 'Skill added successfully!';
        document.getElementById('add-skill-form').reset();
        await initializeApp();
    } catch (error) {
        formResult.textContent = 'Error adding skill. Please try again.';
    }
});

initializeApp();