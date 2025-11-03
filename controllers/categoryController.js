// import Category model
var Category = require('../models/category');

// Get all categories function
exports.getAllCategories = async (req, res) => {
  try {
    // fetch all categories from database
    var allCategories = await Category.findAll({ order: [['id', 'ASC']] });
    console.log('Categories loaded'); // debugging
    
    // prepare data for view
    var userSession = req.session;
    var successMsg = req.flash('success');
    var errorMsg = req.flash('error');
    
    // render categories page
    res.render('categories', { 
      categories: allCategories,
      user: userSession,
      success: successMsg,
      error: errorMsg
    });
  } catch (error) {
    console.log('Error fetching categories:', error);
    req.flash('error', 'Error loading categories');
    
    var emptyList = [];
    res.render('categories', { 
      categories: emptyList, 
      user: req.session, 
      success: [], 
      error: req.flash('error') 
    });
  }
};

// Get categories in JSON format
exports.getCategoriesJSON = async (req, res) => {
  try {
    // get all categories
    var categoryList = await Category.findAll({ order: [['id', 'ASC']] });
    console.log('Sending categories as JSON'); // for debugging
    
    var responseData = { success: true, data: categoryList };
    res.json(responseData);
  } catch (error) {
    console.log('Error fetching categories:', error);
    res.status(500);
    res.json({ success: false, message: 'Error loading categories' });
  }
};

// Create new category function
exports.createCategory = async (req, res) => {
  try {
    // get category details from request
    var categoryName = req.body.name;
    var categoryDescription = req.body.description;
    
    // check if name is provided
    if (!categoryName) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    // create new category
    var newCategory = await Category.create({ 
      name: categoryName, 
      description: categoryDescription 
    });
    
    console.log('Category created:', newCategory); // debugging
    
    res.json({ success: true, message: 'Category created successfully', data: newCategory });
  } catch (error) {
    console.log('Error creating category:', error);
    
    // check for duplicate name error
    if (error.name === 'SequelizeUniqueConstraintError') {
      res.status(400);
      res.json({ success: false, message: 'Category name already exists' });
    } else {
      res.status(500);
      res.json({ success: false, message: 'Error creating category' });
    }
  }
};

// Update category function
exports.updateCategory = async (req, res) => {
  try {
    // get category id
    var categoryId = req.params.id;
    
    // get updated data
    var updatedName = req.body.name;
    var updatedDescription = req.body.description;

    // find category
    var categoryToUpdate = await Category.findByPk(categoryId);
    
    // check if exists
    if (!categoryToUpdate) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    // update category
    categoryToUpdate.name = updatedName;
    categoryToUpdate.description = updatedDescription;
    await categoryToUpdate.save();
    
    console.log('Category updated'); // for debugging
    
    res.json({ success: true, message: 'Category updated successfully', data: categoryToUpdate });
  } catch (error) {
    console.log('Error updating category:', error);
    
    if (error.name === 'SequelizeUniqueConstraintError') {
      res.status(400);
      res.json({ success: false, message: 'Category name already exists' });
    } else {
      res.status(500);
      res.json({ success: false, message: 'Error updating category' });
    }
  }
};

// Delete category function
exports.deleteCategory = async (req, res) => {
  try {
    // get id
    var categoryId = req.params.id;

    // find category
    var categoryToDelete = await Category.findByPk(categoryId);
    
    // check if exists
    if (!categoryToDelete) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    // delete it
    await categoryToDelete.destroy();
    console.log('Category deleted'); // debugging
    
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    console.log('Error deleting category:', error);
    res.status(500);
    res.json({ success: false, message: 'Error deleting category' });
  }
};
