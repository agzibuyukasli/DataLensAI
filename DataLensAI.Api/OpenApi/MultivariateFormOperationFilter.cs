using DataLensAI.Api.Controllers;
using Microsoft.OpenApi;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace DataLensAI.Api.OpenApi;

public class MultivariateFormOperationFilter : IOperationFilter
{
    public void Apply(OpenApiOperation operation, OperationFilterContext context)
    {
        if (context.MethodInfo.DeclaringType != typeof(MultivariateAnomaliesController)) return;
        if (operation.RequestBody?.Content is not { } content ||
            !content.TryGetValue("multipart/form-data", out var media) || media is null) return;
        media.Encoding ??= new Dictionary<string, OpenApiEncoding>();
        media.Encoding["columnNames"] = new OpenApiEncoding { Style = ParameterStyle.Form, Explode = true };
    }
}
