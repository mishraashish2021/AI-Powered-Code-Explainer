<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('code_explanations', function (Blueprint $table) {
            $table->id();
            $table->string('language', 50)->default('plaintext');
            $table->longText('source_code');
            $table->json('result');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('code_explanations');
    }
};
