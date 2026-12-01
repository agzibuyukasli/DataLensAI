using System.Globalization;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace DataLensAI.Api.ModelBinding;

// Applied only to MultivariateAnomalyRequest.Threshold; never changes server culture.
public sealed class InvariantThresholdModelBinder : IModelBinder
{
    public Task BindModelAsync(ModelBindingContext bindingContext)
    {
        ArgumentNullException.ThrowIfNull(bindingContext);
        var name = bindingContext.ModelName;
        var input = bindingContext.ValueProvider.GetValue(name);
        if (input == ValueProviderResult.None)
            return Task.CompletedTask; // Preserve the DTO initializer when the field is omitted.

        bindingContext.ModelState.SetModelValue(name, input);
        // Float supports dot decimals/exponents but deliberately excludes AllowThousands.
        if (input.Values.Count != 1 || string.IsNullOrWhiteSpace(input.FirstValue) ||
            !double.TryParse(input.FirstValue, NumberStyles.Float, CultureInfo.InvariantCulture, out var value) ||
            !double.IsFinite(value))
        {
            // Never echo attempted values or parser exceptions in the HTTP error.
            bindingContext.ModelState.TryAddModelError(name,
                "Eşik sonlu bir sayı olmalı ve 0 ile 1 arasında bulunmalıdır.");
            bindingContext.Result = ModelBindingResult.Failed();
            return Task.CompletedTask;
        }

        bindingContext.Result = ModelBindingResult.Success(value);
        // Existing [Range] validation retains the inclusive 0..1 policy.
        return Task.CompletedTask;
    }
}
