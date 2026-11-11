<?php

use Carbon\Carbon;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_active')->default(true);
        });

        Schema::table('events', function (Blueprint $table) {
            $table->time('event_end_time')->nullable();
            $table->json('images')->nullable();
            $table->string('ticket_type')->default('gratuito');
            $table->decimal('ticket_price', 10, 2)->nullable();
        });

        DB::table('events')->orderBy('id')->chunk(100, function ($events): void {
            foreach ($events as $event) {
                $images = $event->image ? [$event->image] : [];
                $endTime = Carbon::parse($event->event_time)->addHour()->format('H:i:s');
                $isFree = mb_strtolower(trim($event->price)) === 'gratuito';

                DB::table('events')->where('id', $event->id)->update([
                    'event_end_time' => $endTime,
                    'images' => json_encode($images, JSON_THROW_ON_ERROR),
                    'ticket_type' => $isFree ? 'gratuito' : 'pago',
                ]);
            }
        });
    }

    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn(['event_end_time', 'images', 'ticket_type', 'ticket_price']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('is_active');
        });
    }
};
