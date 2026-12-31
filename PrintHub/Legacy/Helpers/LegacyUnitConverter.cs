using PrintHub.Helpers;

namespace PrintHub.Legacy.Helpers;

public static class LegacyUnitConverter
{
    public static decimal ConvertMaterialUsage(
        decimal amount,
        string usageUnit,
        string materialUnit)
    {
        if (amount < 0)
        {
            throw new ArgumentOutOfRangeException(
                nameof(amount),
                "Material usage cannot be negative.");
        }

        var fromUnit = NormalizeUnit(usageUnit);
        var toUnit = NormalizeUnit(materialUnit);

        // No conversion needed
        if (string.Equals(
            fromUnit,
            toUnit,
            StringComparison.OrdinalIgnoreCase))
        {
            return amount;
        }

        // Convert between compatible units
        return (fromUnit, toUnit) switch
        {
            // Inches to feet
            (MaterialUnitConstants.INCHES,
             MaterialUnitConstants.FEET)
                => amount / 12m,

            // Feet to inches
            (MaterialUnitConstants.FEET,
             MaterialUnitConstants.INCHES)
                => amount * 12m,

            // Unsupported conversion
            _ => throw new InvalidOperationException(
                $"Unsupported material unit conversion: " +
                $"{usageUnit} to {materialUnit}")
        };
    }

    private static string NormalizeUnit(string unit)
    {
        if (string.IsNullOrWhiteSpace(unit))
        {
            throw new ArgumentException(
                "Material unit cannot be empty.",
                nameof(unit));
        }

        return unit.Trim().ToLowerInvariant() switch
        {
            // Each
            "ea" or "each"
                => MaterialUnitConstants.EACH,

            // Inches
            "in" or "inch" or "inches"
                => MaterialUnitConstants.INCHES,

            // Feet
            "ft" or "foot" or "feet"
                => MaterialUnitConstants.FEET,

            // Grams
            "g" or "gram" or "grams"
                => MaterialUnitConstants.GRAMS,

            // Milliliters
            "ml" or "milliliter" or "milliliters"
                => MaterialUnitConstants.MILLILITERS,

            // Unknown unit
            _ => throw new InvalidOperationException(
                $"Unsupported material unit: {unit}")
        };
    }
}
