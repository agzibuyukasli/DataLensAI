using System.ComponentModel.DataAnnotations;
using System.ComponentModel;
using Microsoft.AspNetCore.Mvc;
using DataLensAI.Api.ModelBinding;

namespace DataLensAI.Api.DTOs;

public class MultivariateAnomalyRequest : DatasetUploadRequest
{
    [FromForm(Name = "columnNames")]
    [MinLength(2, ErrorMessage = "En az iki farklı sayısal sütun seçin.")]
    public List<string> ColumnNames { get; set; } = [];

    [FromForm(Name = "threshold")]
    [ModelBinder(BinderType = typeof(InvariantThresholdModelBinder))]
    [Description("Invariant sayı: ondalık ayırıcı nokta (0.5); bilimsel gösterim (5e-1) desteklenir. Virgül/binlik ayırıcı kabul edilmez. Alan gönderilmezse 0.5 kullanılır.")]
    [DefaultValue(0.5)]
    [Range(0.0, 1.0, ErrorMessage = "Eşik 0 ile 1 arasında olmalıdır.")]
    public double Threshold { get; set; } = 0.5;
}
