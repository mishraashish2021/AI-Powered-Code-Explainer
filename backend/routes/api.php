<?php

use App\Http\Controllers\CodeExplanationController;
use Illuminate\Support\Facades\Route;

Route::post('/explanations', [CodeExplanationController::class, 'store']);
Route::get('/explanations', [CodeExplanationController::class, 'index']);
