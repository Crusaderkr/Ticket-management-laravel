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
        Schema::create('reassignment_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ticket_id')->constrained()->onDelete('cascade');
            $table->string('status')->default('pending');  
            $table->foreignId('requested_by')->constrained('users')->onDelete('cascade');
            $table->foreignId('requested_to')->constrained('users')->onDelete('cascade'); 

          

            $table->text('reason')->nullable();

            $table->foreignId('approved_by')->nullable()->constrained('users')->onDelete('set null');

            $table->timestamps();
        });

    }

    public function down(): void
    {
        Schema::dropIfExists('reassignment_requests');
    }
};
