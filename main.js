// ==========================================
// ======= Slider ===========================
// ==========================================
const size = $(".slider .link").outerWidth(true);
$('.slider').css({ left: -size });
$(".slider ul li").css({ position: 'relative', opacity: 0, top: '-30px' });

let flag = true;
const $icon = $('.slider .icons .icon'); 

$icon.on('click', function () {
  toggleSlider();
});

function toggleSlider(closeOnly = false) {
  flag = closeOnly ? true : !flag;

  if (flag) {
    $(".slider ul li").each(function(index) {
      $(this)
        .delay(index * 100)
        .animate({opacity:0, top:'-30px'}, 300);
    });
    $('.slider').delay(500).animate({left: -size}, 600);
    $icon.removeClass('fa-xmark').addClass('fa-align-justify');
  } else {
    $('.slider').animate({left: 0}, 600, function() {
      $(".slider ul li").each(function(index) {
        $(this)
          .delay(index * 200)
          .animate({opacity:1, top:'0px'}, 300);
      });
    });
    $icon.removeClass('fa-align-justify').addClass('fa-xmark');
  }
}

$(".slider ul li a").on("click", function(e) {
  e.preventDefault(); 
  toggleSlider(true);
});

// ==========================================
// ======= Loading Overlay ==================
// ==========================================
function showLoading() {
  $('#loading').show();
}

function hideLoading() {
  $('#loading').fadeOut(400, function() { $(this).remove(); });
}

// ==========================================
// ======= AJAX تحميل الوجبات =============
// ==========================================
function loadMeals() {
  showLoading();
  $.ajax({
    url: 'https://www.themealdb.com/api/json/v1/1/filter.php?c=Seafood',
    method: 'GET',
    dataType: 'json',
    success: function (response) {
      const meals = response.meals;
      const $row = $('.row');
      $row.empty();

      let html = '';
      meals.forEach(meal => {
        html += `
          <div class="col-lg-3 col-md-6 col-sm-12">
            <a href="#" class="meal-link d-block image-container" data-id="${meal.idMeal}">
              <img src="${meal.strMealThumb}" class="rounded-lg cursor-pointer" alt="${meal.strMeal}">
              <div class="overlay cursor-pointer">
                <h2 class="text-2xl fw-bolder overlay-text">${meal.strMeal}</h2>
              </div>
            </a>
          </div>
        `;
      });
      $row.html(html);

      // تحقق من تحميل الصور
      const $images = $row.find('img');
      let loaded = 0;
      function checkImages() {
        if (loaded === $images.length) hideLoading();
      }
      $images.each(function() {
        if (this.complete) { loaded++; checkImages(); }
        else {
          $(this).one('load', function(){ loaded++; checkImages(); })
                 .one('error', function(){ loaded++; checkImages(); });
        }
      });
    },
    error: function() { hideLoading(); }
  });
}

// ==========================================
// ======= Load Meal Details ================
// ==========================================
function loadMealDetails(mealId, push=false) {
  showLoading();
  $('#content').load('ingredientDetails.html', function(){
    $.ajax({
      url: `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`,
      method: 'GET',
      dataType: 'json',
      success: function(res){
        const meal = res.meals[0];
        $('#mealDetailsRow').html(`
          <div class="col-12 text-center text-white">
            <h1>${meal.strMeal}</h1>
            <img src="${meal.strMealThumb}" class="img-fluid rounded mb-3" alt="${meal.strMeal}">
            <p>${meal.strInstructions}</p>
          </div>
        `);

        // اختفاء Loading بعد تحميل الصورة
        $('#mealDetailsRow img').on('load', hideLoading);

        if(push) {
          const currentUrl = new URL(window.location);
          if (currentUrl.searchParams.get('id') != mealId) {
            history.pushState({ page:'mealDetails', id:mealId }, '', 'ingredientDetails?id=' + mealId);
          }
        }
      },
      error: function(){ hideLoading(); }
    });
  });
}

// ==========================================
// ======= Load Ingredient ==================
// ==========================================
function loadIngredient(ingredient, push=false) {
  showLoading();
  $("#content").load("ingredientHome.html", function(){
    $.ajax({
      url: `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`,
      method: 'GET',
      dataType: 'json',
      success: function(res){
        const $row = $('#mealsRow').empty();
        res.meals.forEach(meal => {
          $row.append(`
            <div class="col-lg-3 col-md-6 col-sm-12 text-center mb-4">
              <img src="${meal.strMealThumb}" class="img-fluid rounded mb-2" alt="${meal.strMeal}">
              <h4 class="mt-2">${meal.strMeal}</h4>
            </div>
          `);
        });

        // تحقق من الصور
        const $images = $row.find('img');
        let loaded = 0;
        function checkImages() {
          if (loaded === $images.length) hideLoading();
        }
        $images.each(function() {
          if (this.complete) { loaded++; checkImages(); }
          else { $(this).one('load', function(){ loaded++; checkImages(); })
                 .one('error', function(){ loaded++; checkImages(); }); }
        });

        if(push) {
          const currentUrl = new URL(window.location);
          if(currentUrl.searchParams.get('name') != ingredient) {
            history.pushState({ page: "ingredientHome", ingredient: ingredient }, "", "ingredientHome?name=" + ingredient);
          }
        }
      },
      error: function(){ hideLoading(); }
    });
  });
}



// ==========================================
// ======= Click Handlers ===================
// ==========================================
$(document).on('click', '.meal-link', function(e){
  e.preventDefault();
  const mealId = $(this).data('id');
  loadMealDetails(mealId, true);
});

$(document).on("click", ".ingredient-link", function(e){
  e.preventDefault();
  const ingredient = $(this).data("ingredient");
  loadIngredient(ingredient, true);
});

$(document).on("click", "a[data-page]", function(e) {
  e.preventDefault();
  const page = $(this).data("page");
  showLoading();
  $("#content").load(page + ".html", hideLoading);
  history.pushState({ page: page }, "", page);
});



// ==========================================
// ======= onpopstate =======================
// ==========================================
window.onpopstate = function(e) {
  showLoading();
  if(!e.state) {
    $("#content").load("home.html", hideLoading);
    return;
  }
  switch(e.state.page) {
    case "mealDetails":
      loadMealDetails(e.state.id, false);
      break;
    case "ingredientHome":
      loadIngredient(e.state.ingredient, false);
      break;
    default:
      $("#content").load(e.state.page + ".html", hideLoading);
  }
};

// ==========================================
// ======= Init =============================
// ==========================================
$(document).ready(function () {
  $("#content").load("home.html", hideLoading);
  loadMeals();
});d
