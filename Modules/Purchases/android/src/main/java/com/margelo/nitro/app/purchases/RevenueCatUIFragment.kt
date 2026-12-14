package com.margelo.nitro.app.purchases

import android.os.Bundle
import androidx.activity.result.ActivityResultLauncher
import androidx.fragment.app.Fragment
import androidx.fragment.app.FragmentActivity
import com.revenuecat.purchases.ui.revenuecatui.activity.PaywallActivityLauncher
import com.revenuecat.purchases.ui.revenuecatui.activity.PaywallResult as RCPaywallResult
import com.revenuecat.purchases.ui.revenuecatui.activity.PaywallResultHandler
import com.revenuecat.purchases.ui.revenuecatui.customercenter.ShowCustomerCenter

/**
 * A headless fragment that owns RevenueCatUI's activity-result launchers. Launchers must be registered before
 * their owner starts, so they cannot be registered on the already running NitroUI activity on demand.
 */
internal class RevenueCatUIFragment : Fragment() {
  lateinit var paywallLauncher: PaywallActivityLauncher
    private set
  lateinit var customerCenterLauncher: ActivityResultLauncher<Unit>
    private set

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    // Pending callbacks live in the companion, so a fragment recreated with its activity still delivers them.
    paywallLauncher =
      PaywallActivityLauncher(
        this,
        object : PaywallResultHandler {
          override fun onActivityResult(result: RCPaywallResult) {
            pendingPaywall.removeFirstOrNull()?.invoke(result)
          }
        },
      )
    customerCenterLauncher =
      registerForActivityResult(ShowCustomerCenter()) { pendingCustomerCenter.removeFirstOrNull()?.invoke() }
  }

  companion object {
    private const val TAG = "app-purchases.revenuecatui"

    val pendingPaywall = ArrayDeque<(RCPaywallResult) -> Unit>()
    val pendingCustomerCenter = ArrayDeque<() -> Unit>()

    /** Returns the activity's launcher fragment, adding it first if needed. Call on the main thread. */
    fun attach(activity: FragmentActivity): RevenueCatUIFragment {
      val manager = activity.supportFragmentManager
      (manager.findFragmentByTag(TAG) as? RevenueCatUIFragment)?.let { return it }
      val fragment = RevenueCatUIFragment()
      manager.beginTransaction().add(fragment, TAG).commitNowAllowingStateLoss()
      return fragment
    }
  }
}
