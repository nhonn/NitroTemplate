internal import Foundation
internal import NitroModules
internal import RevenueCat

// This module's generated structs share names with RevenueCat's types, so RevenueCat's are always qualified.
final class HybridNativePurchases: HybridNativePurchasesSpec {
  private static var listener: (any Callback<CustomerInfo, Void>)?
  private static let delegate = CustomerInfoDelegate()

  static var isConfigured: Bool { RevenueCat.Purchases.isConfigured }

  static func configure(apiKey: String, appUserId: String?) throws {
    // A JS reload runs configure again; the SDK must only be configured once per process.
    if RevenueCat.Purchases.isConfigured { return }
    RevenueCat.Purchases.configure(withAPIKey: apiKey, appUserID: appUserId)
    RevenueCat.Purchases.shared.delegate = delegate
  }

  static func setLogLevel(level: LogLevel) throws {
    RevenueCat.Purchases.logLevel =
      switch level {
      case .verbose: .verbose
      case .debug: .debug
      case .info: .info
      case .warn: .warn
      case .error: .error
      }
  }

  static func getAppUserId() throws -> String {
    try shared().appUserID
  }

  static func getCustomerInfo() throws -> any Promise<CustomerInfo> {
    let purchases = try shared()
    let promise: any Promise<CustomerInfo> = .pending()
    purchases.getCustomerInfo { info, error in
      settle(promise, info.map(CustomerInfo.init), error)
    }
    return promise
  }

  static func getOfferings() throws -> any Promise<Offerings> {
    let purchases = try shared()
    let promise: any Promise<Offerings> = .pending()
    purchases.getOfferings { offerings, error in
      settle(promise, offerings.map(Offerings.init), error)
    }
    return promise
  }

  static func purchasePackage(offeringIdentifier: String, packageIdentifier: String) throws
    -> any Promise<CustomerInfo?>
  {
    let purchases = try shared()
    let promise: any Promise<CustomerInfo?> = .pending()
    purchases.getOfferings { offerings, error in
      if let error {
        promise.reject(error: error)
        return
      }
      guard let package = offerings?.offering(identifier: offeringIdentifier)?.package(identifier: packageIdentifier)
      else {
        promise.reject(
          error: RuntimeError("No package \(packageIdentifier) in offering \(offeringIdentifier)."))
        return
      }
      purchases.purchase(package: package) { _, info, error, userCancelled in
        if userCancelled {
          promise.resolve(result: nil)
        } else if let error {
          promise.reject(error: error)
        } else {
          promise.resolve(result: info.map(CustomerInfo.init))
        }
      }
    }
    return promise
  }

  static func restorePurchases() throws -> any Promise<CustomerInfo> {
    let purchases = try shared()
    let promise: any Promise<CustomerInfo> = .pending()
    purchases.restorePurchases { info, error in
      settle(promise, info.map(CustomerInfo.init), error)
    }
    return promise
  }

  static func logIn(appUserId: String) throws -> any Promise<LogInResult> {
    let purchases = try shared()
    let promise: any Promise<LogInResult> = .pending()
    purchases.logIn(appUserId) { info, created, error in
      settle(promise, info.map { LogInResult(customerInfo: CustomerInfo($0), created: created) }, error)
    }
    return promise
  }

  static func logOut() throws -> any Promise<CustomerInfo> {
    let purchases = try shared()
    let promise: any Promise<CustomerInfo> = .pending()
    purchases.logOut { info, error in
      settle(promise, info.map(CustomerInfo.init), error)
    }
    return promise
  }

  static func setCustomerInfoListener(listener: (any Callback<CustomerInfo, Void>)?) throws {
    self.listener = listener
  }

  fileprivate static func notify(_ info: RevenueCat.CustomerInfo) {
    listener?.callAndForget(CustomerInfo(info))
  }

  private static func shared() throws -> RevenueCat.Purchases {
    guard RevenueCat.Purchases.isConfigured else {
      throw RuntimeError("Call Purchases.configure before using RevenueCat.")
    }
    return RevenueCat.Purchases.shared
  }

  private static func settle<T>(_ promise: any Promise<T>, _ result: T?, _ error: (any Error)?) {
    if let result {
      promise.resolve(result: result)
    } else {
      promise.reject(error: error ?? RuntimeError("RevenueCat returned no result."))
    }
  }
}

private final class CustomerInfoDelegate: NSObject, PurchasesDelegate {
  func purchases(_ purchases: RevenueCat.Purchases, receivedUpdated customerInfo: RevenueCat.CustomerInfo) {
    HybridNativePurchases.notify(customerInfo)
  }
}

private func milliseconds(_ date: Date?) -> Double? {
  date.map { $0.timeIntervalSince1970 * 1000 }
}

extension CustomerInfo {
  fileprivate init(_ info: RevenueCat.CustomerInfo) {
    self.init(
      originalAppUserId: info.originalAppUserId,
      entitlements: info.entitlements.all.values
        .sorted { $0.identifier < $1.identifier }
        .map(EntitlementInfo.init),
      activeSubscriptions: info.activeSubscriptions.sorted(),
      allPurchasedProductIdentifiers: info.allPurchasedProductIdentifiers.sorted(),
      latestExpirationDate: milliseconds(info.latestExpirationDate),
      managementUrl: info.managementURL?.absoluteString
    )
  }
}

extension EntitlementInfo {
  fileprivate init(_ entitlement: RevenueCat.EntitlementInfo) {
    self.init(
      identifier: entitlement.identifier,
      isActive: entitlement.isActive,
      willRenew: entitlement.willRenew,
      productIdentifier: entitlement.productIdentifier,
      isSandbox: entitlement.isSandbox,
      latestPurchaseDate: milliseconds(entitlement.latestPurchaseDate),
      expirationDate: milliseconds(entitlement.expirationDate)
    )
  }
}

extension Offerings {
  fileprivate init(_ offerings: RevenueCat.Offerings) {
    self.init(
      current: offerings.current.map(Offering.init),
      all: offerings.all.values.sorted { $0.identifier < $1.identifier }.map(Offering.init)
    )
  }
}

extension Offering {
  fileprivate init(_ offering: RevenueCat.Offering) {
    self.init(
      identifier: offering.identifier,
      serverDescription: offering.serverDescription,
      packages: offering.availablePackages.map(Package.init)
    )
  }
}

extension Package {
  fileprivate init(_ package: RevenueCat.Package) {
    self.init(
      identifier: package.identifier,
      offeringIdentifier: package.presentedOfferingContext.offeringIdentifier,
      packageType: PackageType(package.packageType),
      product: StoreProduct(package.storeProduct)
    )
  }
}

extension PackageType {
  fileprivate init(_ type: RevenueCat.PackageType) {
    self =
      switch type {
      case .custom: .custom
      case .lifetime: .lifetime
      case .annual: .annual
      case .sixMonth: .sixmonth
      case .threeMonth: .threemonth
      case .twoMonth: .twomonth
      case .monthly: .monthly
      case .weekly: .weekly
      default: .unknown
      }
  }
}

extension StoreProduct {
  fileprivate init(_ product: RevenueCat.StoreProduct) {
    self.init(
      identifier: product.productIdentifier,
      title: product.localizedTitle,
      description: product.localizedDescription,
      price: NSDecimalNumber(decimal: product.price).doubleValue,
      priceString: product.localizedPriceString,
      currencyCode: product.currencyCode,
      subscriptionPeriod: product.subscriptionPeriod.map(iso8601)
    )
  }
}

private func iso8601(_ period: SubscriptionPeriod) -> String {
  switch period.unit {
  case .day: "P\(period.value)D"
  case .week: "P\(period.value)W"
  case .month: "P\(period.value)M"
  case .year: "P\(period.value)Y"
  @unknown default: "P\(period.value)D"
  }
}
