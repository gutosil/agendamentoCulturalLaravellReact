<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CuratorController;
use App\Http\Controllers\Api\EventController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);
Route::get('/session', [AuthController::class, 'session']);
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/events', [EventController::class, 'index']);
Route::get('/events/{event}', [EventController::class, 'show']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/events', [EventController::class, 'store'])->middleware('role:organizador,administrador');
    Route::put('/events/{event}', [EventController::class, 'update'])->middleware('role:organizador,administrador');
    Route::delete('/events/{event}', [EventController::class, 'destroy'])->middleware('role:organizador,administrador');
    Route::post('/events/{event}/decision', [EventController::class, 'decide'])->middleware('role:curador,administrador');
    Route::get('/dashboard/events', [EventController::class, 'index'])->middleware('role:organizador,curador,administrador');
    Route::get('/curators', [CuratorController::class, 'index'])->middleware('role:administrador');
    Route::post('/categories', [CategoryController::class, 'store'])->middleware('role:administrador');
    Route::put('/categories/{category}', [CategoryController::class, 'update'])->middleware('role:administrador');
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->middleware('role:administrador');
    Route::post('/curators', [CuratorController::class, 'store'])->middleware('role:administrador');
    Route::patch('/curators/{curator}/status', [CuratorController::class, 'setStatus'])->middleware('role:administrador');
    Route::put('/curators/{curator}', [CuratorController::class, 'update'])->middleware('role:administrador');
    Route::delete('/curators/{curator}', [CuratorController::class, 'destroy'])->middleware('role:administrador');
});
