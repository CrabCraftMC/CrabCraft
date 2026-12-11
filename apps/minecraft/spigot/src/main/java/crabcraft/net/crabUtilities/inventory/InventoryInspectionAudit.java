package crabcraft.net.crabUtilities.inventory;

import net.minecraft.core.component.DataComponentPatch;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.network.chat.Component;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.IntFunction;

/** Tracks the net slot changes made through one inspection window. */
final class InventoryInspectionAudit {
    private final int slots;
    private final Map<ItemDefinition, long[]> changes = new LinkedHashMap<>();

    InventoryInspectionAudit(int slots) {
        this.slots = slots;
    }

    ItemStack[] snapshot(IntFunction<ItemStack> itemAt) {
        ItemStack[] before = new ItemStack[slots];
        for (int slot = 0; slot < slots; slot++) before[slot] = itemAt.apply(slot).copy();
        return before;
    }

    boolean record(ItemStack[] before, IntFunction<ItemStack> itemAt) {
        boolean changed = false;
        for (int slot = 0; slot < slots; slot++) {
            ItemStack after = itemAt.apply(slot);
            if (ItemStack.matches(before[slot], after)) continue;
            changed = true;
            add(slot, before[slot], -1);
            add(slot, after, 1);
        }
        return changed;
    }

    private void add(int slot, ItemStack stack, int direction) {
        if (stack.isEmpty()) return;
        changes.computeIfAbsent(new ItemDefinition(stack), ignored -> new long[slots])[slot]
                += (long) direction * stack.getCount();
    }

    String summarize() {
        if (changes.isEmpty()) return "unchanged";

        List<String> removed = new ArrayList<>();
        List<String> added = new ArrayList<>();
        List<String> rearranged = new ArrayList<>();
        changes.forEach((item, deltas) -> {
            long gained = 0;
            long lost = 0;
            for (long delta : deltas) {
                gained += Math.max(0, delta);
                lost += Math.max(0, -delta);
            }
            if (lost > gained) removed.add((lost - gained) + "x " + item.description());
            if (gained > lost) added.add((gained - lost) + "x " + item.description());
            if (gained > 0 && lost > 0) rearranged.add(Math.min(gained, lost) + "x " + item.description());
        });

        List<String> result = new ArrayList<>(3);
        if (!removed.isEmpty()) result.add("removed [" + String.join(", ", removed) + "]");
        if (!added.isEmpty()) result.add("added [" + String.join(", ", added) + "]");
        if (!rearranged.isEmpty()) result.add("rearranged [" + String.join(", ", rearranged) + "]");
        return result.isEmpty() ? "edited and restored (no net change)" : String.join(", ", result);
    }

    static String logText(String value, int limit) {
        StringBuilder safe = new StringBuilder();
        value.codePoints().limit(limit).forEach(codePoint -> {
            int type = Character.getType(codePoint);
            if (Character.isISOControl(codePoint) || type == Character.FORMAT
                    || type == Character.LINE_SEPARATOR || type == Character.PARAGRAPH_SEPARATOR
                    || codePoint == '§' || codePoint == '"' || codePoint == '\\') {
                safe.append('_');
            } else {
                safe.appendCodePoint(codePoint);
            }
        });
        return safe.toString();
    }

    private record ItemDefinition(Item item, DataComponentPatch components, Component name) {
        ItemDefinition(ItemStack stack) {
            this(stack.getItem(), stack.getComponentsPatch(), customName(stack));
        }

        private static Component customName(ItemStack stack) {
            Component name = stack.get(DataComponents.CUSTOM_NAME);
            if (name != null) return name;
            return stack.hasNonDefault(DataComponents.ITEM_NAME) ? stack.get(DataComponents.ITEM_NAME) : null;
        }

        String description() {
            String type = BuiltInRegistries.ITEM.getKey(item).toString();
            if (name != null) return type + " \"" + logText(name.getString(), 80) + "\"";
            return components.isEmpty() ? type : type + " (modified)";
        }
    }
}
