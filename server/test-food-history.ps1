
param(
    [Parameter(Mandatory = $true)]
    [string]$Token
)

# -----------------------------------------
# CONFIGURATION
# -----------------------------------------

$BaseUrl = "http://localhost:5000/api/v1/nutrition/food-recognition-history"

$Headers = @{
    Authorization = "Bearer $Token"
    "Content-Type" = "application/json"
}

$script:Passed = 0
$script:Failed = 0
$script:CreatedIds = @()

# -----------------------------------------
# COMMON API TEST FUNCTION
# -----------------------------------------

function Test-Api {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Url,
        $Body = $null
    )

    Write-Host "`n----------------------------------" -ForegroundColor DarkGray
    Write-Host "TEST: $Name" -ForegroundColor Cyan
    Write-Host "METHOD: $Method" -ForegroundColor Gray
    Write-Host "URL: $Url" -ForegroundColor Gray

    try {
        $Params = @{
            Uri = $Url
            Method = $Method
            Headers = $Headers
            ErrorAction = "Stop"
        }

        if ($null -ne $Body) {
            $Params.Body = $Body | ConvertTo-Json -Depth 10
        }

        $Response = Invoke-RestMethod @Params

        Write-Host "PASS" -ForegroundColor Green
        $script:Passed++

        return $Response
    }
    catch {
        Write-Host "FAIL" -ForegroundColor Red
        $script:Failed++

        Write-Host $_.Exception.Message -ForegroundColor Yellow

        if ($_.ErrorDetails.Message) {
            Write-Host $_.ErrorDetails.Message -ForegroundColor Yellow
        }

        return $null
    }
}

# -----------------------------------------
# CHECK TOKEN
# -----------------------------------------

if (
    [string]::IsNullOrWhiteSpace($Token) -or
    $Token -eq "YOUR_ACCESS_TOKEN" -or
    $Token -eq "PASTE_ACTUAL_ACCESS_TOKEN"
) {
    Write-Host "Please provide a valid JWT token." -ForegroundColor Red
    exit 1
}

Write-Host "`n==================================" -ForegroundColor Yellow
Write-Host "FOOD RECOGNITION HISTORY TESTS" -ForegroundColor Yellow
Write-Host "==================================" -ForegroundColor Yellow

# -----------------------------------------
# TEST 1: SAVE FIRST FOOD HISTORY
# -----------------------------------------

$Body1 = @{
    imageUrl = $null

    recognizedFoods = @(
        @{
            foodName = "Paneer"
            estimatedQuantity = 100
            unit = "grams"
            calories = 265
            proteinGrams = 18
            carbohydrateGrams = 3
            fatGrams = 20
        }
    )

    totalCalories = 265
    totalProteinGrams = 18
    totalCarbohydrateGrams = 3
    totalFatGrams = 20
    confidence = 0.95
    notes = "Automated test - lunch"
}

$Saved1 = Test-Api `
    "Save first history" `
    "POST" `
    $BaseUrl `
    $Body1

if ($Saved1 -and $Saved1.data.id) {
    $script:CreatedIds += $Saved1.data.id

    Write-Host "Created ID: $($Saved1.data.id)" -ForegroundColor Green
}

# -----------------------------------------
# TEST 2: SAVE SECOND FOOD HISTORY
# -----------------------------------------

$Body2 = @{
    imageUrl = $null

    recognizedFoods = @(
        @{
            foodName = "Dal"
            estimatedQuantity = 150
            unit = "grams"
            calories = 180
            proteinGrams = 12
            carbohydrateGrams = 25
            fatGrams = 4
        }
    )

    totalCalories = 180
    totalProteinGrams = 12
    totalCarbohydrateGrams = 25
    totalFatGrams = 4
    confidence = 0.90
    notes = "Automated test - dinner"
}

$Saved2 = Test-Api `
    "Save second history" `
    "POST" `
    $BaseUrl `
    $Body2

if ($Saved2 -and $Saved2.data.id) {
    $script:CreatedIds += $Saved2.data.id

    Write-Host "Created ID: $($Saved2.data.id)" -ForegroundColor Green
}

# -----------------------------------------
# TEST 3: GET PAGINATED HISTORY
# -----------------------------------------

$ListUrl = "${BaseUrl}?page=1&limit=10"

$List = Test-Api `
    "Get paginated history" `
    "GET" `
    $ListUrl

# -----------------------------------------
# TEST 4: SEARCH FOOD
# -----------------------------------------

$SearchUrl = "${BaseUrl}?search=Paneer"

Test-Api `
    "Search Paneer" `
    "GET" `
    $SearchUrl

# -----------------------------------------
# TEST 5: FILTER BY DATE
# -----------------------------------------

$Today = Get-Date -Format "yyyy-MM-dd"

$DateUrl = "${BaseUrl}?startDate=${Today}&endDate=${Today}"

Test-Api `
    "Filter by today's date" `
    "GET" `
    $DateUrl

# -----------------------------------------
# TEST 6: GET HISTORY BY ID
# -----------------------------------------

if ($script:CreatedIds.Count -gt 0) {

    $FirstId = $script:CreatedIds[0]

    $GetByIdUrl = "${BaseUrl}/${FirstId}"

    Test-Api `
        "Get history by ID" `
        "GET" `
        $GetByIdUrl
}
else {
    Write-Host "`nSKIPPED: Get by ID - no record was created." -ForegroundColor Yellow
}

# -----------------------------------------
# TEST 7: DELETE SINGLE HISTORY
# -----------------------------------------

if ($script:CreatedIds.Count -gt 0) {

    $FirstId = $script:CreatedIds[0]

    $DeleteUrl = "${BaseUrl}/${FirstId}"

    Test-Api `
        "Delete single history" `
        "DELETE" `
        $DeleteUrl
}
else {
    Write-Host "`nSKIPPED: Single delete - no record was created." -ForegroundColor Yellow
}

# -----------------------------------------
# TEST 8: BULK DELETE
# -----------------------------------------

if ($script:CreatedIds.Count -gt 1) {

    $RemainingIds = @(
        $script:CreatedIds | Select-Object -Skip 1
    )

    $BulkBody = @{
        historyIds = $RemainingIds
    }

    $BulkUrl = "${BaseUrl}/bulk"

    Test-Api `
        "Bulk delete history" `
        "DELETE" `
        $BulkUrl `
        $BulkBody
}
else {
    Write-Host "`nSKIPPED: Bulk delete - insufficient records created." -ForegroundColor Yellow
}

# -----------------------------------------
# FINAL SUMMARY
# -----------------------------------------

Write-Host "`n==================================" -ForegroundColor Yellow
Write-Host "FINAL TEST SUMMARY" -ForegroundColor Yellow
Write-Host "==================================" -ForegroundColor Yellow

Write-Host "Passed: $script:Passed" -ForegroundColor Green
Write-Host "Failed: $script:Failed" -ForegroundColor Red

if ($script:Failed -eq 0 -and $script:Passed -eq 8) {
    Write-Host "`nALL TESTS PASSED!" -ForegroundColor Green
}
else {
    Write-Host "`nSome tests failed or were skipped. Check the output above." -ForegroundColor Yellow
}
