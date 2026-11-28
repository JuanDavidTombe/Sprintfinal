<?php

namespace App\Services;

use Illuminate\Validation\ValidationException;

class UnitConversionService
{
    public const VALID_UNITS = ['kg', 'g', 'litro', 'ml', 'unidad'];

    public static function normalize(?string $unit): string
    {
        $u = strtolower(trim((string) $unit));

        return match ($u) {
            'kg', 'kgs', 'kilo', 'kilos', 'kilogramo', 'kilogramos' => 'kg',
            'g', 'gr', 'grs', 'gramo', 'gramos' => 'g',
            'litro', 'litros', 'l', 'lt', 'lts' => 'litro',
            'ml', 'mililitro', 'mililitros', 'cc' => 'ml',
            'unidad', 'unidades', 'und', 'unds', 'u' => 'unidad',
            default => $u,
        };
    }

    /**
     * Convierte una cantidad desde $fromUnit hacia $toUnit.
     * Lanza ValidationException (HTTP 422) si las unidades son incompatibles.
     */
    public static function convert(float $quantity, string $fromUnit, string $toUnit): float
    {
        $from = self::normalize($fromUnit);
        $to = self::normalize($toUnit);

        if ($from === '' || $to === '') {
            return round($quantity, 4);
        }

        if ($from === $to) {
            return round($quantity, 4);
        }

        if ($from === 'g' && $to === 'kg') {
            return round($quantity / 1000, 4);
        }

        if ($from === 'kg' && $to === 'g') {
            return round($quantity * 1000, 4);
        }

        if ($from === 'ml' && $to === 'litro') {
            return round($quantity / 1000, 4);
        }

        if ($from === 'litro' && $to === 'ml') {
            return round($quantity * 1000, 4);
        }

        throw ValidationException::withMessages([
            'unit' => ["Unidades incompatibles: no se puede convertir de '{$fromUnit}' a '{$toUnit}'."],
        ]);
    }

    /**
     * Convierte una cantidad a masa equivalente en kg/litros (o null para unidad).
     */
    public static function toMassKg(float $quantity, ?string $unit): ?float
    {
        return match (self::normalize($unit)) {
            'kg', 'litro' => round($quantity, 4),
            'g', 'ml' => round($quantity / 1000, 4),
            'unidad' => null,
            default => round($quantity, 4),
        };
    }

    public static function areCompatible(?string $fromUnit, ?string $toUnit): bool
    {
        try {
            self::convert(1.0, (string) $fromUnit, (string) $toUnit);
            return true;
        } catch (ValidationException $e) {
            return false;
        }
    }
}
