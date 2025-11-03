// main.js - Asset Management System Frontend
$(document).ready(function() {
  initializeDataTables();
  initializeAssetHandlers();
  initializeEmployeeHandlers();
  initializeCategoryHandlers();
  initializeIssueHandlers();
  initializeReturnHandlers();
  initializeScrapHandlers();
  initializeHistoryHandlers();
});

function initializeDataTables() {
  const config = { 
    pageLength: 10, 
    lengthMenu: [[10, 25, 50, -1], [10, 25, 50, "All"]],
    responsive: true
  };
  
  if ($('#assetTable').length) $('#assetTable').DataTable(config);
  if ($('#employeeTable').length) $('#employeeTable').DataTable(config);
  if ($('#categoryTable').length) $('#categoryTable').DataTable(config);
  if ($('#stockTable').length) $('#stockTable').DataTable(config);
  if ($('#issueTable').length) $('#issueTable').DataTable({...config, order: [[0, 'desc']]});
  if ($('#returnTable').length) $('#returnTable').DataTable({...config, order: [[0, 'desc']]});
  if ($('#scrapTable').length) $('#scrapTable').DataTable({...config, order: [[0, 'desc']]});
  if ($('#historyTable').length) $('#historyTable').DataTable({...config, order: [[0, 'desc']]});
}

// ==================== Asset Handlers ====================
function initializeAssetHandlers() {
  $('#addAssetBtn').click(function() { 
    $('#assetForm')[0].reset(); 
    $('#assetId').val(''); 
    $('#assetModal .modal-title').text('Add Asset'); 
    new bootstrap.Modal($('#assetModal')).show(); 
  });
  
  $(document).on('click', '#assetTable .edit-btn', function() { 
    const id = $(this).data('id'); 
    const row = $(this).closest('tr'); 
    $('#assetId').val(id); 
    $('#assetName').val(row.find('td:eq(1)').text()); 
    $('#assetCategory').val(row.find('td:eq(2)').text()); 
    $('#assetQuantity').val(row.find('td:eq(3)').text()); 
    $('#assetStatus').val(row.find('td:eq(4)').text().trim()); 
    $('#assetModal .modal-title').text('Edit Asset'); 
    new bootstrap.Modal($('#assetModal')).show(); 
  });
  
  $('#saveAssetBtn').click(function() { 
    const id = $('#assetId').val(); 
    const data = { 
      name: $('#assetName').val(), 
      category: $('#assetCategory').val(), 
      quantity: $('#assetQuantity').val(), 
      status: $('#assetStatus').val() 
    }; 
    const url = id ? `/assets/api/update/${id}` : '/assets/api/create'; 
    const method = id ? 'PUT' : 'POST'; 
    
    $.ajax({ 
      url: url, 
      method: method, 
      contentType: 'application/json', 
      data: JSON.stringify(data), 
      success: function(r) { 
        if(r.success) { 
          showAlert('success', r.message); 
          setTimeout(() => location.reload(), 1000); 
        } 
      }, 
      error: function(xhr) { 
        showAlert('danger', xhr.responseJSON?.message || 'Failed'); 
      } 
    }); 
  });
  
  $(document).on('click', '#assetTable .delete-btn', function() { 
    const id = $(this).data('id'); 
    if(confirm('Delete this asset?')) {
      $.ajax({ 
        url: `/assets/api/delete/${id}`, 
        method: 'DELETE', 
        success: function(r) { 
          if(r.success) { 
            showAlert('success', r.message); 
            setTimeout(() => location.reload(), 1000); 
          } 
        }, 
        error: function(xhr) { 
          showAlert('danger', 'Delete failed'); 
        } 
      }); 
    }
  });

  // Scrap from assets list
  $(document).on('click', '#assetTable .scrap-btn', function() {
    const name = $(this).data('name');
    const category = $(this).data('category');
    // reset form
    $('#assetScrapForm')[0].reset();
    $('#scrapAssetName').val(name);
    $('#scrapCategory').val(category);
    // set today's date
    const today = new Date().toISOString().split('T')[0];
    $('#scrapDate').val(today);
    // show modal
    new bootstrap.Modal($('#assetScrapModal')).show();
  });

  // Save scrap initiated from assets page
  $('#saveAssetScrapBtn').click(function() {
    const assetName = $('#scrapAssetName').val();
    const category = $('#scrapCategory').val();
    const quantity = $('#scrapQuantity').val();
    const scrapReason = $('#scrapReason').val();
    const scrapDate = $('#scrapDate').val();

    if (!assetName || !category || !quantity || !scrapReason || !scrapDate) {
      showAlert('danger', 'Please fill all fields');
      return;
    }

    $.ajax({
      url: '/scrap/api/create',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({ assetName, category, quantity, scrapReason, scrapDate }),
      success: function(response) {
        if (response.success) {
          showAlert('success', response.message);
          var modal = bootstrap.Modal.getInstance(document.getElementById('assetScrapModal'));
          if (modal) modal.hide();
          setTimeout(() => location.reload(), 800);
        } else {
          showAlert('danger', response.message || 'Error scrapping asset');
        }
      },
      error: function(xhr) {
        var errorMsg = xhr.responseJSON && xhr.responseJSON.message ? xhr.responseJSON.message : 'Error scrapping asset';
        showAlert('danger', errorMsg);
      }
    });
  });
}

// ==================== Employee Handlers ====================
function initializeEmployeeHandlers() {
  $('#addEmployeeBtn').click(function() { 
    $('#employeeForm')[0].reset(); 
    $('#employeeId').val(''); 
    $('#employeeModal .modal-title').text('Add Employee'); 
    new bootstrap.Modal($('#employeeModal')).show(); 
  });
  
  $(document).on('click', '#employeeTable .edit-btn', function() { 
    const id = $(this).data('id'); 
    const row = $(this).closest('tr'); 
    $('#employeeId').val(id); 
    $('#employeeName').val(row.find('td:eq(1)').text()); 
    $('#employeeEmail').val(row.find('td:eq(2)').text()); 
    $('#employeeDepartment').val(row.find('td:eq(3)').text()); 
    $('#employeeStatus').val(row.find('td:eq(4)').text().trim()); 
    $('#employeeModal .modal-title').text('Edit Employee'); 
    new bootstrap.Modal($('#employeeModal')).show(); 
  });
  
  $('#saveEmployeeBtn').click(function() { 
    const id = $('#employeeId').val(); 
    const data = { 
      name: $('#employeeName').val(), 
      email: $('#employeeEmail').val(), 
      department: $('#employeeDepartment').val(), 
      status: $('#employeeStatus').val() 
    }; 
    const url = id ? `/employees/api/update/${id}` : '/employees/api/create'; 
    const method = id ? 'PUT' : 'POST'; 
    
    $.ajax({ 
      url: url, 
      method: method, 
      contentType: 'application/json', 
      data: JSON.stringify(data), 
      success: function(r) { 
        if(r.success) { 
          showAlert('success', r.message); 
          setTimeout(() => location.reload(), 1000); 
        } 
      }, 
      error: function(xhr) { 
        showAlert('danger', xhr.responseJSON?.message || 'Failed'); 
      } 
    }); 
  });
  
  $(document).on('click', '#employeeTable .delete-btn', function() { 
    const id = $(this).data('id'); 
    if(confirm('Delete this employee?')) {
      $.ajax({ 
        url: `/employees/api/delete/${id}`, 
        method: 'DELETE', 
        success: function(r) { 
          if(r.success) { 
            showAlert('success', r.message); 
            setTimeout(() => location.reload(), 1000); 
          } 
        }, 
        error: function(xhr) { 
          showAlert('danger', 'Delete failed'); 
        } 
      }); 
    }
  });
}

// ==================== Category Handlers ====================
function initializeCategoryHandlers() {
  $('#addCategoryBtn').click(function() { 
    $('#categoryForm')[0].reset(); 
    $('#categoryId').val(''); 
    $('#categoryModal .modal-title').text('Add Category'); 
    new bootstrap.Modal($('#categoryModal')).show(); 
  });
  
  $(document).on('click', '#categoryTable .edit-btn', function() { 
    const id = $(this).data('id'); 
    const row = $(this).closest('tr'); 
    $('#categoryId').val(id); 
    $('#categoryName').val(row.find('td:eq(1)').text()); 
    $('#categoryDescription').val(row.find('td:eq(2)').text() === '-' ? '' : row.find('td:eq(2)').text()); 
    $('#categoryModal .modal-title').text('Edit Category'); 
    new bootstrap.Modal($('#categoryModal')).show(); 
  });
  
  $('#saveCategoryBtn').click(function() { 
    const id = $('#categoryId').val(); 
    const data = { 
      name: $('#categoryName').val(), 
      description: $('#categoryDescription').val() 
    }; 
    const url = id ? `/categories/api/update/${id}` : '/categories/api/create'; 
    const method = id ? 'PUT' : 'POST'; 
    
    $.ajax({ 
      url: url, 
      method: method, 
      contentType: 'application/json', 
      data: JSON.stringify(data), 
      success: function(r) { 
        if(r.success) { 
          showAlert('success', r.message); 
          setTimeout(() => location.reload(), 1000); 
        } 
      }, 
      error: function(xhr) { 
        showAlert('danger', xhr.responseJSON?.message || 'Failed'); 
      } 
    }); 
  });
  
  $(document).on('click', '#categoryTable .delete-btn', function() { 
    const id = $(this).data('id'); 
    if(confirm('Delete this category?')) {
      $.ajax({ 
        url: `/categories/api/delete/${id}`, 
        method: 'DELETE', 
        success: function(r) { 
          if(r.success) { 
            showAlert('success', r.message); 
            setTimeout(() => location.reload(), 1000); 
          } 
        }, 
        error: function(xhr) { 
          showAlert('danger', 'Delete failed'); 
        } 
      }); 
    }
  });
}

// ==================== Issue Handlers ====================
function initializeIssueHandlers() {
  // Populate dropdowns when modal opens
  $('#addIssueBtn').click(function() { 
    $('#issueForm')[0].reset(); 
    $('#issueDate').val(new Date().toISOString().split('T')[0]);
    $('#issueModal .modal-title').text('Issue Asset');
    
    // Show loading state in dropdowns
    $('#issueAssetId').html('<option value="">Loading assets...</option>');
    $('#issueEmployeeId').html('<option value="">Loading employees...</option>');
    
    // Show modal immediately for better UX
    const modal = new bootstrap.Modal($('#issueModal'));
    modal.show();
    
    // Load assets with availability information
    $.ajax({
      url: '/assets/api/all',
      method: 'GET',
      success: function(response) {
        if (response.success && response.data && response.data.length > 0) {
          $('#issueAssetId').html('<option value="">Select Asset</option>');
          response.data.forEach(function(asset) {
            const assignedQty = asset.assignedQuantity || 0;
            const scrappedQty = asset.scrappedQuantity || 0;
            const availableQty = asset.quantity - assignedQty - scrappedQty;
            const disabled = availableQty <= 0 ? 'disabled' : '';
            
            let displayText = '';
            if (availableQty > 0) {
              displayText = `${asset.name} (Available: ${availableQty}/${asset.quantity})`;
            } else {
              displayText = `${asset.name} (Out of Stock - ${assignedQty} assigned, ${scrappedQty} scrapped)`;
            }
            
            $('#issueAssetId').append(
              `<option value="${asset.id}" 
                       data-name="${asset.name}" 
                       data-available="${availableQty}" 
                       ${disabled}>
                ${displayText}
              </option>`
            );
          });
        } else {
          $('#issueAssetId').html('<option value="">No assets found</option>');
        }
      },
      error: function(xhr, status, error) {
        console.error('Error loading assets:', error);
        $('#issueAssetId').html('<option value="">Error loading assets</option>');
        showAlert('danger', 'Failed to load assets');
      }
    });
    
    // Load active employees
    $.ajax({
      url: '/employees/api/all',
      method: 'GET',
      success: function(response) {
        if (response.success && response.data && response.data.length > 0) {
          $('#issueEmployeeId').html('<option value="">Select Employee</option>');
          let activeCount = 0;
          response.data.forEach(function(emp) {
            // Only show Active employees
            if (emp.status === 'Active') {
              $('#issueEmployeeId').append(
                `<option value="${emp.id}" data-name="${emp.name}">
                  ${emp.name} - ${emp.department}
                </option>`
              );
              activeCount++;
            }
          });
          
          if (activeCount === 0) {
            $('#issueEmployeeId').html('<option value="">No active employees available</option>');
          }
        } else {
          $('#issueEmployeeId').html('<option value="">No employees found</option>');
        }
      },
      error: function(xhr, status, error) {
        console.error('Error loading employees:', error);
        $('#issueEmployeeId').html('<option value="">Error loading employees</option>');
        showAlert('danger', 'Failed to load employees');
      }
    });
  });
  
  // Update max quantity when asset is selected
  $('#issueAssetId').on('change', function() {
    const availableQty = $(this).find('option:selected').data('available');
    const assetName = $(this).find('option:selected').data('name');
    
    if (availableQty !== undefined) {
      $('#issueQuantity').attr('max', availableQty);
      $('#issueQuantity').val('');
      
      if (availableQty > 0) {
        $('#issueQuantity').attr('placeholder', `Max: ${availableQty}`);
        $('#quantityHelp').text(`Maximum available: ${availableQty} units`);
      } else {
        $('#issueQuantity').attr('placeholder', 'Out of stock');
        $('#quantityHelp').text('This asset is out of stock');
      }
    }
  });
  
  // Save issue with validation
  $('#saveIssueBtn').click(function() { 
    const assetId = $('#issueAssetId').val();
    const employeeId = $('#issueEmployeeId').val();
    const assetName = $('#issueAssetId option:selected').data('name');
    const employeeName = $('#issueEmployeeId option:selected').data('name');
    const availableQty = $('#issueAssetId option:selected').data('available');
    const requestedQty = parseInt($('#issueQuantity').val());
    
    // Client-side validation
    if (!assetId || !employeeId) {
      showAlert('warning', 'Please select both asset and employee');
      return;
    }
    
    if (!requestedQty || requestedQty <= 0) {
      showAlert('warning', 'Please enter a valid quantity');
      return;
    }
    
    if (requestedQty > availableQty) {
      showAlert('danger', `Cannot issue ${requestedQty} units. Only ${availableQty} units available.`);
      return;
    }
    
    const data = { 
      assetId: assetId,
      employeeId: employeeId,
      assetName: assetName, 
      employeeName: employeeName, 
      quantity: requestedQty, 
      issueDate: $('#issueDate').val() 
    }; 
    
    $.ajax({ 
      url: '/issue/api/create', 
      method: 'POST', 
      contentType: 'application/json', 
      data: JSON.stringify(data), 
      success: function(r) { 
        if(r.success) { 
          showAlert('success', r.message); 
          setTimeout(() => location.reload(), 1000); 
        } 
      }, 
      error: function(xhr) { 
        showAlert('danger', xhr.responseJSON?.message || 'Failed'); 
      } 
    }); 
  });
  
  $(document).on('click', '#issueTable .delete-btn', function() { 
    const id = $(this).data('id'); 
    if(confirm('Delete this issue record?')) {
      $.ajax({ 
        url: `/issue/api/delete/${id}`, 
        method: 'DELETE', 
        success: function(r) { 
          if(r.success) { 
            showAlert('success', r.message); 
            setTimeout(() => location.reload(), 1000); 
          } 
        }, 
        error: function(xhr) { 
          var msg = xhr.responseJSON?.message || 'Delete failed';
          showAlert('danger', msg); 
        } 
      }); 
    }
  });
}

// ==================== Return Handlers ====================
function initializeReturnHandlers() {
  // Populate dropdowns when modal opens
  $('#addReturnBtn').click(function() { 
    $('#returnForm')[0].reset(); 
    $('#returnDate').val(new Date().toISOString().split('T')[0]);
    $('#returnModal .modal-title').text('Return Asset');
    
    // Show loading state
    $('#returnAssetId').html('<option value="">Select Employee First</option>');
    $('#returnEmployeeId').html('<option value="">Loading employees...</option>');
    
    // Show modal immediately
    const modal = new bootstrap.Modal($('#returnModal'));
    modal.show();
    
    // Load employees who might have assets
    $.ajax({
      url: '/employees/api/all',
      method: 'GET',
      success: function(response) {
        if (response.success && response.data && response.data.length > 0) {
          $('#returnEmployeeId').html('<option value="">Select Employee</option>');
          let activeCount = 0;
          response.data.forEach(function(emp) {
            if (emp.status === 'Active') {
              $('#returnEmployeeId').append(
                `<option value="${emp.id}" data-name="${emp.name}">
                  ${emp.name} - ${emp.department}
                </option>`
              );
              activeCount++;
            }
          });
          
          if (activeCount === 0) {
            $('#returnEmployeeId').html('<option value="">No active employees</option>');
          }
        } else {
          $('#returnEmployeeId').html('<option value="">No employees found</option>');
        }
      },
      error: function(xhr, status, error) {
        console.error('Error loading employees:', error);
        $('#returnEmployeeId').html('<option value="">Error loading employees</option>');
        showAlert('danger', 'Failed to load employees');
      }
    });
  });
  
  // When employee is selected, load their assigned assets
  $('#returnEmployeeId').on('change', function() {
    const employeeId = $(this).val();
    const employeeName = $(this).find('option:selected').data('name');
    
    if (!employeeId) {
      $('#returnAssetId').html('<option value="">Select Employee First</option>');
      return;
    }
    
    $('#returnAssetId').html('<option value="">Loading assigned assets...</option>');
    
    // Load assets assigned to this employee
    $.ajax({
      url: `/assignments/api/employee/${employeeId}`,
      method: 'GET',
      success: function(response) {
        if (response.success && response.data && response.data.length > 0) {
          $('#returnAssetId').html('<option value="">Select Asset</option>');
          response.data.forEach(function(assignment) {
            $('#returnAssetId').append(
              `<option value="${assignment.assetId}" 
                       data-name="${assignment.assetName}" 
                       data-quantity="${assignment.quantity}">
                ${assignment.assetName} (Quantity: ${assignment.quantity})
              </option>`
            );
          });
        } else {
          $('#returnAssetId').html('<option value="">This employee has no assets assigned</option>');
          showAlert('info', `${employeeName} has no assets to return`);
        }
      },
      error: function(xhr, status, error) {
        console.error('Error loading employee assets:', error);
        $('#returnAssetId').html('<option value="">Error loading assets</option>');
        showAlert('danger', 'Failed to load assigned assets');
      }
    });
  });
  
  // Set max quantity when asset is selected
  $('#returnAssetId').on('change', function() {
    const maxQty = $(this).find('option:selected').data('quantity');
    if (maxQty) {
      $('#returnQuantity').attr('max', maxQty);
      $('#returnQuantity').attr('placeholder', `Max: ${maxQty}`);
    }
  });
  
  // Save return with validation
  $('#saveReturnBtn').click(function() {
    const assetId = $('#returnAssetId').val();
    const employeeId = $('#returnEmployeeId').val();
    const assetName = $('#returnAssetId option:selected').data('name');
    const employeeName = $('#returnEmployeeId option:selected').data('name');
    const maxQty = $('#returnAssetId option:selected').data('quantity');
    const returnQty = parseInt($('#returnQuantity').val());
    
    // Client-side validation
    if (!assetId || !employeeId) {
      showAlert('warning', 'Please select both employee and asset');
      return;
    }
    
    if (!returnQty || returnQty <= 0) {
      showAlert('warning', 'Please enter a valid quantity');
      return;
    }
    
    if (returnQty > maxQty) {
      showAlert('danger', `Cannot return ${returnQty} units. Employee only has ${maxQty} units assigned.`);
      return;
    }
    
    const data = { 
      assetId: assetId,
      employeeId: employeeId,
      assetName: assetName, 
      employeeName: employeeName, 
      quantity: returnQty,
      returnDate: $('#returnDate').val(),
      condition: $('#returnCondition').val()
    }; 
    
    $.ajax({ 
      url: '/return/api/create', 
      method: 'POST', 
      contentType: 'application/json', 
      data: JSON.stringify(data), 
      success: function(r) { 
        if(r.success) { 
          showAlert('success', r.message); 
          setTimeout(() => location.reload(), 1000); 
        } 
      }, 
      error: function(xhr) { 
        showAlert('danger', xhr.responseJSON?.message || 'Failed'); 
      } 
    }); 
  });
  
  $(document).on('click', '#returnTable .delete-btn', function() { 
    const id = $(this).data('id'); 
    if(confirm('Delete this return record?')) {
      $.ajax({ 
        url: `/return/api/delete/${id}`, 
        method: 'DELETE', 
        success: function(r) { 
          if(r.success) { 
            showAlert('success', r.message); 
            setTimeout(() => location.reload(), 1000); 
          } 
        }, 
        error: function(xhr) { 
          showAlert('danger', 'Delete failed'); 
        } 
      }); 
    }
  });
}

// ==================== Scrap Handlers ====================
function initializeScrapHandlers() {
  $('#addScrapBtn').click(function() { 
    $('#scrapForm')[0].reset(); 
    $('#scrapDate').val(new Date().toISOString().split('T')[0]);
    $('#scrapModal .modal-title').text('Scrap Asset'); 
    new bootstrap.Modal($('#scrapModal')).show(); 
  });
  
  $('#saveScrapBtn').click(function() { 
    const data = { 
      assetName: $('#scrapAssetName').val(), 
      category: $('#scrapCategory').val(), 
      quantity: $('#scrapQuantity').val(),
      scrapReason: $('#scrapReason').val(),
      scrapDate: $('#scrapDate').val()
    }; 
    
    $.ajax({ 
      url: '/scrap/api/create', 
      method: 'POST', 
      contentType: 'application/json', 
      data: JSON.stringify(data), 
      success: function(r) { 
        if(r.success) { 
          showAlert('success', r.message); 
          setTimeout(() => location.reload(), 1000); 
        } 
      }, 
      error: function(xhr) { 
        showAlert('danger', xhr.responseJSON?.message || 'Failed'); 
      } 
    }); 
  });
  
  $(document).on('click', '#scrapTable .delete-btn', function() { 
    const id = $(this).data('id'); 
    if(confirm('Delete this scrap record?')) {
      $.ajax({ 
        url: `/scrap/api/delete/${id}`, 
        method: 'DELETE', 
        success: function(r) { 
          if(r.success) { 
            showAlert('success', r.message); 
            setTimeout(() => location.reload(), 1000); 
          } 
        }, 
        error: function(xhr) { 
          showAlert('danger', 'Delete failed'); 
        } 
      }); 
    }
  });
}

// ==================== History Handlers ====================
function initializeHistoryHandlers() {
  $(document).on('click', '#historyTable .delete-btn', function() { 
    const id = $(this).data('id'); 
    if(confirm('Delete this history record?')) {
      $.ajax({ 
        url: `/history/api/delete/${id}`, 
        method: 'DELETE', 
        success: function(r) { 
          if(r.success) { 
            showAlert('success', r.message); 
            setTimeout(() => location.reload(), 1000); 
          } 
        }, 
        error: function(xhr) { 
          showAlert('danger', 'Delete failed'); 
        } 
      }); 
    }
  });
}

// ==================== Utility Functions ====================
function showAlert(type, message) {
  const alertHtml = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">${message}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
  $('.container').prepend(alertHtml);
  setTimeout(() => $('.alert').fadeOut(), 3000);
}
