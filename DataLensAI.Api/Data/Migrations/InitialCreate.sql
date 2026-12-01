IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
CREATE TABLE [Datasets] (
    [Id] int NOT NULL IDENTITY,
    [FileName] nvarchar(255) NOT NULL,
    [RowCount] int NOT NULL DEFAULT 0,
    [ColumnCount] int NOT NULL DEFAULT 0,
    [UploadedAt] datetime2 NOT NULL DEFAULT (SYSUTCDATETIME()),
    [Status] nvarchar(30) NOT NULL DEFAULT N'Uploaded',
    CONSTRAINT [PK_Datasets] PRIMARY KEY ([Id])
);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261107113259_InitialCreate', N'10.0.14');

COMMIT;
GO

