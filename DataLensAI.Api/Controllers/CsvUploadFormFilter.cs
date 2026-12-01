using DataLensAI.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace DataLensAI.Api.Controllers;

// Read the bounded form before model binding so request-limit errors remain HTTP 413.
public class CsvUploadFormFilter : IAsyncResourceFilter
{
    public async Task OnResourceExecutionAsync(ResourceExecutingContext context, ResourceExecutionDelegate next)
    {
        var request = context.HttpContext.Request;
        if (request.ContentLength > CsvService.MaxRequestBytes)
        {
            context.Result = Error(413, "Dosya boyutu en fazla 5 MB olabilir.");
            return;
        }
        if (request.ContentType is null ||
            !request.ContentType.StartsWith("multipart/form-data", StringComparison.OrdinalIgnoreCase))
        {
            context.Result = Error(400, "Dosyayı multipart/form-data biçiminde file alanıyla gönderin.");
            return;
        }
        try
        {
            var form = await request.ReadFormAsync(context.HttpContext.RequestAborted);
            if (form.Files.Count != 1 || form.Files.GetFile("file") is null)
            {
                context.Result = Error(400, "file alanında tam olarak bir CSV dosyası gönderin.");
                return;
            }
        }
        catch (BadHttpRequestException exception) when (exception.StatusCode == 413)
        {
            context.Result = Error(413, "Dosya boyutu en fazla 5 MB olabilir.");
            return;
        }
        catch (InvalidDataException exception)
        {
            // FormReader exposes multipart size-limit failures as InvalidDataException.
            var tooLarge = exception.Message.StartsWith("Multipart body length limit", StringComparison.Ordinal);
            context.Result = Error(tooLarge ? 413 : 400, tooLarge
                ? "Dosya boyutu en fazla 5 MB olabilir."
                : "Dosya yükleme isteği geçersiz.");
            return;
        }
        await next();
    }

    private static ObjectResult Error(int status, string message) =>
        new(new { message }) { StatusCode = status };
}
