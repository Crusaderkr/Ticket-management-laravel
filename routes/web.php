<?php

use App\Http\Controllers\TicketController;
use App\Http\Controllers\AssignmentController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ReassignmentController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth'])->group(function () {

    Route::get('/dashboard', [DashboardController::class, 'index']) ->name('dashboard');

    Route::get('/tickets', [TicketController::class, 'index'])->name('tickets.index');
    Route::get('/tickets/create', [TicketController::class, 'showCreateForm'])->name('tickets.create');
    Route::post('/tickets', [TicketController::class, 'store'])->name('tickets.store');

    Route::get('/tickets/{ticket}', [TicketController::class, 'show'])->name('tickets.show');
    Route::put('/tickets/{ticket}', [TicketController::class, 'update'])->name('tickets.update');
    Route::delete('/tickets/{ticket}', [TicketController::class, 'destroy'])->name('tickets.destroy');
    Route::post('/tickets/{ticket}/comments', [TicketController::class, 'addComment'])->name('tickets.comments.store');
    Route::post('/tickets/{id}/restore', [TicketController::class, 'restore'])->name('tickets.restore');

    Route::post('/tickets/{ticket}/assign', [AssignmentController::class, 'store'])->name('tickets.assign');
    Route::put('/assignments/{assignment}', [AssignmentController::class, 'update']);
    Route::get('/tickets/{ticket}/assignments', [AssignmentController::class, 'ticketAssignments']);

    Route::get('/reassignments', [ReassignmentController::class, 'index'])->name('reassignments.index');
    Route::post('/reassignments', [ReassignmentController::class, 'store'])->name('reassignments.store');
    Route::put('/reassignments/{reassignmentRequest}', [ReassignmentController::class, 'update'])->name('reassignments.update');

    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::get('/users/create', [UserController::class, 'showCreateForm'])->name('users.create');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
    Route::post('/users/{id}/restore', [UserController::class, 'restore'])->name('users.restore');
});


require __DIR__.'/settings.php';
