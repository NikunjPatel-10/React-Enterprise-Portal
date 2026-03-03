import { ModuleProvider } from "./store/module/moduleSelectionContext";
import { FormAccessProvider } from "./store/FormAccessContext";
import { ReactFlowProvider } from "@xyflow/react";
import Routing from "./core/components/routes/routing/Routing";
import { NodeProvider } from "./store/NodeContexts/DepartmentNodeContext";
import { LedgerHeadNodeProvider } from "./store/NodeContexts/LedgerHeadNodeContext";
import { LoadingProvider } from "./store/LoadingContext";
import GlobalLoader from "./shared/components/GlobalLoader/GlobalLoader";
import useDynamicTitle from "./utils/useDynamicTitle";
import { setGlobalApiFailureHandler } from "./utils/axios";
import { ApiFailureProvider, useApiFailure } from "./store/ApiFailureContext";
import { Provider } from "react-redux";
import { store } from "./store/store";
import { getBrowserName } from "./shared/utilities/functions/getBrowserName";
import { BreadcrumbProvider } from "./store/breadcrumbContext";

function ApiFailureConnector() {
  const { showFailure } = useApiFailure();
  setGlobalApiFailureHandler(showFailure);
  return null; // no UI
}
const browser = getBrowserName();
console.log("browser",browser)

if (browser === 'Safari') {
  // apply Safari-specific logic
  document.body.classList.add('safari');
}
function App() {
  useDynamicTitle();

  return (
    <LoadingProvider>
      <ApiFailureProvider>
        <BreadcrumbProvider>
          <ApiFailureConnector />
          <Provider store={store}>
            <ReactFlowProvider>
              <LedgerHeadNodeProvider>
                <NodeProvider>
                  <FormAccessProvider>
                    <ModuleProvider>
                      {/* Wrap your entire app with the provider */}
                      <GlobalLoader />
                      <Routing />
                      {/* All routes will now have access to module context */}
                    </ModuleProvider>
                  </FormAccessProvider>
                </NodeProvider>
              </LedgerHeadNodeProvider>
            </ReactFlowProvider>
          </Provider>
        </BreadcrumbProvider>
      </ApiFailureProvider>
    </LoadingProvider >
  );
}

export default App;
