import { describe, it, expect, beforeEach } from "vitest";
import {
  getUserAddressesFromDB,
  saveUserAddressToDB,
  deleteUserAddressFromDB,
  setDefaultUserAddressInDB,
  inMemoryAddresses,
} from "@/lib/neon";

describe("User Saved Addresses & Flipkart 1-Click Checkout Ledger", () => {
  beforeEach(() => {
    // Clear and restore seed
    inMemoryAddresses.length = 0;
    inMemoryAddresses.push({
      id: "ADDR-TEST-1",
      userId: "USR-0002",
      name: "Sample Customer",
      phone: "9876543210",
      addressLine1: "Flat 402, Silicon Heights, HITEC City",
      addressLine2: "Madhapur",
      landmark: "Near Cyber Towers",
      city: "Hyderabad",
      state: "Telangana",
      pincode: "500081",
      addressType: "HOME",
      isDefault: true,
      createdAt: new Date().toISOString(),
    });
  });

  it("retrieves addresses for a specific user id", async () => {
    const list = await getUserAddressesFromDB("USR-0002");
    expect(list.length).toBe(1);
    expect(list[0].city).toBe("Hyderabad");
    expect(list[0].pincode).toBe("500081");
  });

  it("returns empty list if user has no saved addresses", async () => {
    const list = await getUserAddressesFromDB("USR-NONEXISTENT");
    expect(list.length).toBe(0);
  });

  it("saves a new lab / work delivery address", async () => {
    const newAddr = await saveUserAddressToDB("USR-0002", {
      name: "Ganen Karthik",
      phone: "9014808515",
      addressLine1: "Partsly Hardware Labs, T-Hub Phase 2",
      city: "Hyderabad",
      state: "Telangana",
      pincode: "500081",
      addressType: "LAB",
      isDefault: false,
    });

    expect(newAddr.id).toBeDefined();
    expect(newAddr.name).toBe("Ganen Karthik");
    expect(newAddr.addressType).toBe("LAB");

    const all = await getUserAddressesFromDB("USR-0002");
    expect(all.length).toBe(2);
  });

  it("clears other default flags when a new address is set to default", async () => {
    const newAddr = await saveUserAddressToDB("USR-0002", {
      name: "Ganen Karthik",
      phone: "9014808515",
      addressLine1: "Innovation Hub",
      city: "Hyderabad",
      state: "Telangana",
      pincode: "500081",
      addressType: "WORK",
      isDefault: true,
    });

    const all = await getUserAddressesFromDB("USR-0002");
    const first = all.find((a) => a.id === "ADDR-TEST-1");
    const second = all.find((a) => a.id === newAddr.id);

    expect(second?.isDefault).toBe(true);
    expect(first?.isDefault).toBe(false);
  });

  it("allows setting default address via setDefaultUserAddressInDB", async () => {
    await saveUserAddressToDB("USR-0002", {
      id: "ADDR-TEST-2",
      name: "Second Address",
      phone: "9014808515",
      addressLine1: "Gachibowli",
      city: "Hyderabad",
      state: "Telangana",
      pincode: "500032",
      addressType: "HOME",
      isDefault: false,
    });

    await setDefaultUserAddressInDB("USR-0002", "ADDR-TEST-2");

    const all = await getUserAddressesFromDB("USR-0002");
    const addr1 = all.find((a) => a.id === "ADDR-TEST-1");
    const addr2 = all.find((a) => a.id === "ADDR-TEST-2");

    expect(addr2?.isDefault).toBe(true);
    expect(addr1?.isDefault).toBe(false);
  });

  it("deletes a saved address by id", async () => {
    const deleted = await deleteUserAddressFromDB("USR-0002", "ADDR-TEST-1");
    expect(deleted).toBe(true);

    const remaining = await getUserAddressesFromDB("USR-0002");
    expect(remaining.length).toBe(0);
  });
});
