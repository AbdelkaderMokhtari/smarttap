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
        Schema::create('subscription_requests', function (Blueprint $table) {
            $table->id();
            $table->enum('plan_type', ['trial', 'monthly', 'yearly', 'lifetime']);
            $table->unsignedTinyInteger('tier')->nullable(); // 1, 2, or 3 — null for trial & lifetime
            $table->string('owner_name');
            $table->string('owner_email');
            $table->string('owner_phone');
            $table->string('restaurant_name');
            $table->unsignedInteger('num_tables');
            $table->string('payment_proof_path')->nullable(); // null for trial
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
            $table->text('admin_note')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subscription_requests');
    }
};
