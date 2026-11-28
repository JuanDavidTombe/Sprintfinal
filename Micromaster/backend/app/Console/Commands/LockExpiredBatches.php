<?php

namespace App\Console\Commands;

use App\Models\Batch;
use App\Services\InventoryMovementService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class LockExpiredBatches extends Command
{
    protected $signature = 'batches:lock-expired';

    protected $description = 'Bloquea lotes vencidos en cuarentena sanitaria y registra el movimiento de merma en Kardex';

    public function handle(): int
    {
        $today = now()->toDateString();

        $expiredBatches = Batch::where('is_quarantined', false)
            ->whereDate('expiration_date', '<', $today)
            ->get();

        if ($expiredBatches->isEmpty()) {
            $this->info('No hay lotes vencidos pendientes por bloquear.');
            return 0;
        }

        $count = 0;

        DB::transaction(function () use ($expiredBatches, &$count) {
            foreach ($expiredBatches as $batch) {
                $batch->is_quarantined = true;
                $batch->status = 'critical';
                $batch->quarantine_reason = 'Bloqueo legal/sanitario automático: Fecha de vencimiento cumplida (Hard Lock)';
                $batch->save();

                if ((float) $batch->quantity > 0) {
                    InventoryMovementService::record(
                        $batch,
                        'waste',
                        (float) $batch->quantity,
                        'BatchExpiredLock',
                        $batch->id,
                        'Cuarentena y merma automática por fecha de vencimiento cumplida (Hard Lock)',
                        null
                    );
                }

                $count++;
            }
        });

        $this->info("Se bloquearon {$count} lote(s) vencido(s) y se asentó su merma en el Kardex.");

        return 0;
    }
}
