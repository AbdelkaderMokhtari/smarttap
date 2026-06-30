<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMenuItemRequest;
use App\Http\Requests\UpdateMenuItemRequest;
use App\Models\Category;
use App\Models\MenuItem;
use Illuminate\Http\Request;

class MenuItemController extends Controller
{
    public function index()
    {
        return MenuItem::with('category')->get();
    }

    public function store(StoreMenuItemRequest $request)
    {
        $category = Category::find($request->category_id);

        if (! $category) {
            return response()->json([
                'message' => 'Invalid category_id for this tenant.',
            ], 422);
        }

        $tenant = tenant();

        $path = null;
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('menu_items', 'public');
        }

        $menuItem = MenuItem::create([
            'tenant_id' => $tenant->id,
            'category_id' => $category->id,
            'name' => $request->name,
            'description' => $request->description,
            'price_da' => $request->price_da,
            'image_path' => $path,
            'is_available' => $request->boolean('is_available', true),
        ]);

        return response()->json($menuItem, 201);
    }

    public function show(Request $request)
    {
        $menuItem = MenuItem::with('category')->find($request->route('menu_item'));

        if (! $menuItem) {
            return response()->json(['message' => 'Menu item not found.'], 404);
        }

        return response()->json($menuItem);
    }

    public function update(UpdateMenuItemRequest $request)
    {
        $menuItem = MenuItem::find($request->route('menu_item'));

        if (! $menuItem) {
            return response()->json(['message' => 'Menu item not found.'], 404);
        }

        if ($request->has('category_id')) {
            $category = Category::find($request->category_id);

            if (! $category) {
                return response()->json([
                    'message' => 'Invalid category_id for this tenant.',
                ], 422);
            }
        }

        $menuItem->update($request->only([
            'category_id', 'name', 'description', 'price_da', 'is_available',
        ]));

        return response()->json($menuItem);
    }

    public function destroy(Request $request)
    {
        $menuItem = MenuItem::find($request->route('menu_item'));

        if (! $menuItem) {
            return response()->json(['message' => 'Menu item not found.'], 404);
        }

        $menuItem->delete();

        return response()->json(['message' => 'Menu item deleted.']);
    }
}