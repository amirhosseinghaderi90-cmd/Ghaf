<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('Organizational_Unit', function (Blueprint $table) {
            $table->id();
            $table->string('unit_name')->unique();
        });

        Schema::create('User', function (Blueprint $table) {
            $table->id();
            $table->string('full_name');
            $table->string('personal_code')->unique();
            $table->string('password');
            $table->string('role');
            $table->foreignId('unit_id')
                ->constrained('Organizational_Unit')
                ->onUpdate('cascade')
                ->onDelete('cascade');
            $table->timestamps();
        });

        Schema::create('Issue', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                ->constrained('User')
                ->onUpdate('cascade')
                ->onDelete('cascade');
            $table->foreignId('unit_id')
                ->constrained('Organizational_Unit')
                ->onUpdate('cascade')
                ->onDelete('cascade');
            $table->string('title');
            $table->text('description');
            $table->tinyInteger('priority_level');
            $table->timestamp('submitted_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('Organizational_Unit');
        Schema::dropIfExists('User');
        schema::dropIfExists('Issue');
    }
};
