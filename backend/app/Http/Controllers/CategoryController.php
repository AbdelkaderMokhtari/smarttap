<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        return Category::orderBy('display_order')->get();
    }

    public function store(StoreCategoryRequest $request)
    {
        $tenant = tenant();

        $category = Category::create([
            'tenant_id' => $tenant->id,
            'name' => $request->name,
            'display_order' => $request->display_order ?? 0,
        ]);

        return response()->json($category, 201);
    }

    public function show(Request $request)
    {
        $category = Category::find($request->route('category'));

        if (! $category) {
            return response()->json(['message' => 'Category not found.'], 404);
        }

        return $category;
    }

    public function update(UpdateCategoryRequest $request)
    {
        $category = Category::find($request->route('category'));

        if (! $category) {
            return response()->json(['message' => 'Category not found.'], 404);
        }

        $category->update($request->validated());

        return response()->json($category);
    }

    public function destroy(Request $request)
    {
        $category = Category::find($request->route('category'));

        if (! $category) {
            return response()->json(['message' => 'Category not found.'], 404);
        }

        $category->delete();

        return response()->json(['message' => 'Category deleted.']);
    }
}